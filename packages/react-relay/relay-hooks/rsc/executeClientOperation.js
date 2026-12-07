/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict-local
 * @format
 * @oncall relay
 */

'use strict';

// Executes a client-rooted operation that reads Relay RSC fields or server
// values in the request's server Environment and returns the payloads the
// client normalizes, as a `{payload, next}` chain.
//
// Each payload is the GraphQL payload the server received, projected onto the
// client's artifact (what only the server reads stays on the server), with
// each RSC field's bound element and each server value's value at the key the
// client reads it. The records of those values are found as the client's
// normalizer finds them: from the payload's data, never from what the Store
// holds later.

import type {ServerExecution} from './RelayServerExecution';
import type {ServerQueryOptions} from './serverQuery';
import type {ServerQueryExecution} from './serverQueryExecutions';
import type {
  ConcreteRequest,
  DataID,
  GraphQLResponse,
  GraphQLSingularResponse,
  GraphQLTaggedNode,
  IEnvironment,
  PayloadError,
  Variables,
} from 'relay-runtime';
import type {PayloadExtensions} from 'relay-runtime/network/RelayNetworkTypes';
import type {OperationLoader} from 'relay-runtime/store/RelayStoreTypes';
import type {
  NormalizationRootNode,
  NormalizationSelection,
} from 'relay-runtime/util/NormalizationNode';
import type {ProvidedVariablesType} from 'relay-runtime/util/RelayConcreteNode';

const {bindRscFieldValue, prepareRscFields} = require('./RelayRscFieldBinding');
const {
  RelayRscFieldValue,
  RelayServerValue,
} = require('./RelayRscFieldHandler');
const {startServerExecution} = require('./RelayServerExecution');
const {
  __internal: {
    RelayIncrementalDeliveryConverter,
    defaultGetDataID,
    getLocalVariables,
  },
  Record: RelayModernRecord,
  ROOT_ID,
  ROOT_TYPE,
  Store: RelayModernStore,
  createOperationDescriptor,
  generateClientID,
  getModuleComponentKey,
  getModuleOperationKey,
  getRequest,
  getStorageKey,
  isPromise,
} = require('relay-runtime');

export type ClientOperationPayload = GraphQLResponse;

export type ClientOperationChunk = {
  readonly payload: ClientOperationPayload,
  readonly next: Promise<?ClientOperationChunk>,
};

type Path = ReadonlyArray<string | number>;
type Response = {readonly [key: string]: unknown};

// Where an incremental payload goes: its selections and variables, the
// record its data is at (a `@defer`) or the list its item joins (a
// `@stream`), and the type of that record or of the list's items.
type Placeholder = {
  readonly selections: ReadonlyArray<NormalizationSelection>,
  readonly variables: Variables,
  readonly dataID: ?DataID,
  readonly typeName: ?string,
  // A `@stream`'s list.
  readonly listStorageKey: ?string,
};

// Where a projection is: the object's record, its type, its response path,
// and its read site (an RSC element's identity), restarting at each record.
type Position = {
  readonly dataID: ?DataID,
  readonly typeName: ?string,
  readonly path: Path,
  readonly site: Path,
};

function isResponse(value: unknown): value is Response {
  return value != null && typeof value === 'object' && !Array.isArray(value);
}

function keyOf(label: string, path: Path): string {
  return JSON.stringify([label, path.map(String)]);
}

// Whether the client reads where `path` points in projected `data`: a path
// through a key the projection dropped is a server-only field's.
function readsPath(data: unknown, path: Path): boolean {
  let current = data;
  for (let ii = 0; ii < path.length; ii++) {
    if (current == null) {
      // The client attaches it to the null above.
      return true;
    }
    const segment = path[ii];
    current = Array.isArray(current)
      ? current[Number(segment)]
      : isResponse(current)
        ? current[String(segment)]
        : undefined;
    if (current === undefined) {
      return false;
    }
  }
  return true;
}

// Provided variables come in two cohorts. Those the client-safe selections
// read, the client computed and sent: the server uses those values, never its
// own providers. Those only server selections read (e.g. a root fragment's),
// the server computes.
function withoutProviders(
  request: ConcreteRequest,
  clientProvided: ?ProvidedVariablesType,
): ConcreteRequest {
  const provided = request.params.providedVariables;
  if (provided == null) {
    return request;
  }
  const serverOnly: {[name: string]: ProvidedVariablesType[string]} = {};
  Object.keys(provided).forEach(name => {
    if (clientProvided?.[name] == null) {
      serverOnly[name] = provided[name];
    }
  });
  return {
    ...request,
    params: {
      ...request.params,
      providedVariables:
        Object.keys(serverOnly).length > 0 ? serverOnly : undefined,
    },
  };
}

// A mutation's records are under a root of its own, as the client's are, so
// that two executions never share records.
const serverRootPrefix = `client:server:${Math.random().toString(36).slice(2)}:`;
let nextServerRoot = 0;

function executeClientOperation(
  environment: IEnvironment,
  serverRequestNode: GraphQLTaggedNode,
  clientRequestNode: GraphQLTaggedNode,
  variables: Variables,
  options?: ServerQueryOptions,
): Promise<?ClientOperationChunk> {
  const clientNode = getRequest(clientRequestNode);
  const request = withoutProviders(
    getRequest(serverRequestNode),
    clientNode.params.providedVariables,
  );
  const error = prepareRscFields(
    environment,
    request.serverHandoff,
    request.params.name,
    'executeClientOperation',
  );
  if (error != null) {
    return Promise.reject(error);
  }
  const root =
    request.params.operationKind === 'query'
      ? ROOT_ID
      : `${serverRootPrefix}${nextServerRoot++}`;
  const operation = createOperationDescriptor(
    request,
    variables,
    undefined,
    root,
  );
  const getDataID = environment.getDataID?.() ?? defaultGetDataID;
  const loader: ?OperationLoader =
    environment.getOperationLoader?.() ??
    environment.getStore().getOperationLoader();
  // What `load` resolved, as the executor uses it: `get` need not return it.
  const loadedModules: Map<unknown, NormalizationRootNode> = new Map();
  const clientVariables = operation.request.variables;

  // The chain: each link settles when its payload, or the end, is known.
  let ended = false;
  let settle: (link: ?ClientOperationChunk | Error) => void = () => {};
  const nextLink = (): Promise<?ClientOperationChunk> => {
    const promise = new Promise<?ClientOperationChunk>((resolve, reject) => {
      settle = link => (link instanceof Error ? reject(link) : resolve(link));
    });
    promise.catch(() => {});
    return promise;
  };
  const head = nextLink();
  const end = (failure: ?Error): void => {
    if (!ended) {
      ended = true;
      settle(failure ?? null);
    }
  };
  const emit = (payload: ClientOperationPayload): void => {
    if (!ended) {
      const current = settle;
      current({next: nextLink(), payload});
    }
  };
  // Payloads leave in order: one whose server values are still evaluating,
  // or whose `@module` is still loading, holds back the ones after it.
  let queue: Promise<void> = Promise.resolve();
  const enqueue = (send: () => void | Promise<void>): void => {
    queue = queue.then(() => {
      if (!ended) {
        return send();
      }
    });
  };
  function fail(failure: Error): void {
    started.fail(failure);
    end(failure);
  }

  // The executor reads responses in GraphQL's incremental delivery format
  // (graphql-js 17) as label/path payloads; so does this request, and the
  // client gets those.
  const converter = new RelayIncrementalDeliveryConverter();
  // Each placeholder the projection passed, by label and path. An incremental
  // payload waits for its placeholder, as the server's executor buffers it
  // until the payload that holds the placeholder is normalized. One that no
  // placeholder claims (e.g. a root fragment's, which only the server reads)
  // never reaches the client: it is cleared with the next root payload or at
  // the end, as the executor clears it.
  const placeholders: Map<string, Placeholder> = new Map();
  const waiting: Map<string, Array<() => void>> = new Map();
  // The payloads a projection's placeholders claimed: projected right after
  // it, before any later payload, as the executor normalizes the payloads
  // waiting for a placeholder with the payload that holds it.
  const claimed: Array<() => Promise<void>> = [];
  const register = (label: string, path: Path, placeholder: Placeholder) => {
    const key = keyOf(label, path);
    if (placeholders.has(key)) {
      return;
    }
    placeholders.set(key, placeholder);
    waiting.get(key)?.forEach(resume => resume());
    waiting.delete(key);
    // A deferred fragment graphql-js 17 left out (its data was in an earlier
    // result) is read whole, as the executor reads it.
    const unannounced =
      placeholder.listStorageKey == null
        ? converter.unannouncedFragment(label, path)
        : null;
    if (unannounced != null) {
      claimed.push(() =>
        project({...unannounced, label, path: [...path]}, placeholder),
      );
    }
  };
  // A projection that throws (e.g. an operation loader failing
  // synchronously) fails the request, as one that rejects does.
  const project = (
    item: GraphQLSingularResponse,
    placeholder: ?Placeholder,
  ): Promise<void> =>
    new Promise<?GraphQLSingularResponse>(resolve =>
      resolve(place(item, placeholder, started.execution)),
    ).then(payload => {
      if (payload != null) {
        emit(payload);
      }
      return projectClaimed();
    }, fail);
  const projectClaimed = (): void | Promise<void> => {
    const next = ended ? null : claimed.shift();
    return next != null ? next().then(projectClaimed) : undefined;
  };
  // An incremental payload goes to its placeholder: a deferred payload's is at
  // its path, a streamed item's at its list's. Run in the queue, in order with
  // the projections that register placeholders and the root payloads that
  // clear them.
  const claim = (
    item: GraphQLSingularResponse,
    label: string,
    path: Path,
  ): void | Promise<void> => {
    const keys = [keyOf(label, path), keyOf(label, path.slice(0, -1))];
    const found = keys
      .map(key => placeholders.get(key))
      .find(each => each != null);
    if (found != null) {
      return project(item, found);
    }
    let resumed = false;
    keys.forEach(key => {
      const resumes = waiting.get(key) ?? [];
      resumes.push(() => {
        if (!resumed) {
          resumed = true;
          claimed.push(() => project(item, placeholders.get(key)));
        }
      });
      waiting.set(key, resumes);
    });
  };
  // The record of an object, as the client's normalizer computes it: by its
  // ID, or by where it is.
  const recordOf = (
    item: Response,
    concreteType: ?string,
    parentID: ?DataID,
    storageKey: string,
    index?: number,
  ): ?DataID => {
    // No parent record: below an actor change, whose records are its actor's.
    if (parentID == null) {
      return null;
    }
    const type =
      concreteType ??
      (typeof item.__typename === 'string' ? item.__typename : null);
    const id = type != null ? getDataID(item, type) : null;
    return typeof id === 'string' && id !== ''
      ? id
      : generateClientID(parentID, storageKey, index);
  };
  // `@module` operations still loading.
  const loading: Array<Promise<void>> = [];
  // The paths of the RSC field values delivered so far, by record and
  // storage key.
  const delivered = new Map<DataID, Map<string, Path>>();
  // Each RSC field value is rendered once: every alias of its storage key,
  // and every payload that reads it again, gets the same element.
  const bound: WeakMap<RelayRscFieldValue, unknown> = new WeakMap();

  // `raw` projected onto `selections`, merged into `existing`, with each RSC
  // field's and server value's value at its response key.
  const projectObject = (
    existing: unknown,
    raw: Response,
    selections: ReadonlyArray<NormalizationSelection>,
    scope: Variables,
    position: Position,
    readValue: (
      dataID: DataID,
      storageKey: string,
      isServerValue: boolean,
      position: Position,
      key: string,
    ) => unknown,
  ): {[key: string]: unknown} => {
    const result: {[key: string]: unknown} = isResponse(existing)
      ? {...existing}
      : {};
    if (typeof raw.__typename === 'string') {
      result.__typename = raw.__typename;
    }
    const typeName =
      typeof raw.__typename === 'string' ? raw.__typename : position.typeName;
    const child = (
      item: Response,
      concreteType: ?string,
      storageKey: string,
      key: string,
      index?: number,
    ): Position => {
      const segments = index != null ? [key, index] : [key];
      const dataID = recordOf(
        item,
        concreteType,
        position.dataID,
        storageKey,
        index,
      );
      return {
        dataID,
        path: [...position.path, ...segments],
        site: dataID != null ? [dataID] : [...position.site, ...segments],
        typeName: concreteType,
      };
    };
    const visit = (
      inner: ReadonlyArray<NormalizationSelection>,
      variables: Variables,
    ): void =>
      inner.forEach(selection => {
        switch (selection.kind) {
          case 'Condition':
            if (
              Boolean(variables[selection.condition]) === selection.passingValue
            ) {
              visit(selection.selections, variables);
            }
            break;
          case 'InlineFragment':
            if (
              selection.abstractKey != null
                ? Object.hasOwn(raw, selection.abstractKey)
                : typeName === selection.type || typeName === ROOT_TYPE
            ) {
              visit(selection.selections, variables);
            }
            break;
          case 'ClientExtension':
            visit(selection.selections, variables);
            break;
          case 'FragmentSpread':
            // The client artifact spreads no root fragment.
            if (selection.rscRenderID == null) {
              visit(
                selection.fragment.selections,
                getLocalVariables(
                  variables,
                  selection.fragment.argumentDefinitions,
                  selection.args,
                ),
              );
            }
            break;
          case 'Defer':
            // As the normalizer reads it: deferred, its data arrives in a
            // payload of its own at this path; otherwise it is read here.
            if (selection.if == null || variables[selection.if] !== false) {
              register(selection.label, position.path, {
                dataID: position.dataID,
                listStorageKey: null,
                selections: selection.selections,
                typeName,
                variables,
              });
            } else {
              visit(selection.selections, variables);
            }
            break;
          case 'Stream':
            selection.selections.forEach(field => {
              if (field.kind === 'LinkedField') {
                // Its later items arrive one by one, below the list's path.
                register(
                  selection.label,
                  [...position.path, field.alias ?? field.name],
                  {
                    dataID: position.dataID,
                    listStorageKey: getStorageKey(field, variables),
                    selections: field.selections,
                    typeName: field.concreteType,
                    variables,
                  },
                );
              }
            });
            visit(selection.selections, variables);
            break;
          case 'ScalarField': {
            const key = selection.alias ?? selection.name;
            const isServerValue = selection.name.startsWith('serverValue$');
            const {dataID} = position;
            if (Object.hasOwn(raw, key)) {
              result[key] = raw[key];
            } else if (
              dataID != null &&
              (isServerValue || selection.name.startsWith('rsc$'))
            ) {
              const value = readValue(
                dataID,
                getStorageKey(selection, variables),
                isServerValue,
                position,
                key,
              );
              if (value !== undefined) {
                result[key] = value;
              }
            }
            break;
          }
          case 'TypeDiscriminator':
            if (Object.hasOwn(raw, selection.abstractKey)) {
              result[selection.abstractKey] = raw[selection.abstractKey];
            }
            break;
          case 'LinkedField':
          case 'ActorChange': {
            // An actor change's records are its actor's: nothing is placed
            // below, but placeholders below it keep their response path and
            // type, as the actor's own normalization reads them.
            const field =
              selection.kind === 'LinkedField'
                ? selection
                : selection.linkedField;
            const key = field.alias ?? field.name;
            if (!Object.hasOwn(raw, key)) {
              break;
            }
            const value = raw[key];
            const storageKey = getStorageKey(field, variables);
            const at = (item: Response, index?: number): Position =>
              selection.kind === 'LinkedField'
                ? child(item, field.concreteType, storageKey, key, index)
                : {
                    dataID: null,
                    path: [
                      ...position.path,
                      ...(index != null ? [key, index] : [key]),
                    ],
                    site: [],
                    typeName: field.concreteType,
                  };
            const existingValue = result[key];
            if (Array.isArray(value)) {
              result[key] = value.map((item, index) =>
                isResponse(item)
                  ? projectObject(
                      Array.isArray(existingValue)
                        ? existingValue[index]
                        : null,
                      item,
                      field.selections,
                      variables,
                      at(item, index),
                      readValue,
                    )
                  : item,
              );
            } else if (isResponse(value)) {
              result[key] = projectObject(
                existingValue,
                value,
                field.selections,
                variables,
                at(value),
                readValue,
              );
            } else {
              result[key] = value;
            }
            break;
          }
          case 'ModuleImport': {
            const operationKey = getModuleOperationKey(selection.documentName);
            [
              getModuleComponentKey(selection.documentName),
              operationKey,
            ].forEach(key => {
              if (Object.hasOwn(raw, key)) {
                result[key] = raw[key];
              }
            });
            // The module's own selections, from its loaded normalization.
            const reference =
              selection.operationModuleProvider ?? raw[operationKey];
            if (reference == null) {
              break;
            }
            if (loader == null) {
              throw new Error(
                `executeClientOperation: \`${selection.documentName}\` selects ` +
                  '`@module` data, which needs an operation loader.',
              );
            }
            const node: ?NormalizationRootNode =
              loader.get(reference) ?? loadedModules.get(reference);
            if (node == null) {
              const load = loader.load(reference).then(loaded => {
                if (loaded == null) {
                  throw new Error(
                    `executeClientOperation: The \`@module\` operation of \`${selection.documentName}\` did not load.`,
                  );
                }
                loadedModules.set(reference, loaded);
              });
              // Also when a later selection throws, which fails the request
              // before anything waits for the load.
              load.catch(fail);
              loading.push(load);
              break;
            }
            const moduleOperation =
              node.kind === 'Request' ? node.operation : node;
            visit(
              moduleOperation.selections,
              getLocalVariables(
                variables,
                moduleOperation.argumentDefinitions,
                selection.args,
              ),
            );
            break;
          }
          default:
            // Handles, client edges and resolvers read nothing in the
            // response.
            break;
        }
      });
    visit(selections, scope);
    return result;
  };

  // The client payload for one the server received: its data projected (an
  // incremental payload onto its placeholder's selections), with an RSC
  // field's bound element, a server value's value, or null with the field's
  // errors at each, and only the GraphQL errors at what the client reads. A
  // server value still evaluating, or a `@module` still loading, holds it
  // back; it is projected again once that settles.
  const place = (
    item: GraphQLSingularResponse,
    placeholder: ?Placeholder,
    execution: ServerQueryExecution,
  ): Promise<?GraphQLSingularResponse> => {
    if (item.extensions?.is_normalized === true) {
      throw new Error(
        `executeClientOperation: A normalized payload of \`${request.params.name}\` ` +
          'cannot be projected onto the client operation.',
      );
    }
    const source = environment.getStore().getSource();
    const errors: Array<PayloadError> = [];
    const pending: Array<Promise<unknown>> = [];
    const readValue = (
      dataID: DataID,
      storageKey: string,
      isServerValue: boolean,
      position: Position,
      key: string,
    ): unknown => {
      const record = source.get(dataID);
      const value =
        record != null
          ? RelayModernRecord.getValue(record, storageKey)
          : undefined;
      const path = [...position.path, key];
      if (value instanceof RelayRscFieldValue) {
        let fields = delivered.get(dataID);
        if (fields == null) {
          fields = new Map();
          delivered.set(dataID, fields);
        }
        if (!fields.has(storageKey)) {
          fields.set(storageKey, path);
        }
        if (!bound.has(value)) {
          bound.set(
            value,
            bindRscFieldValue(
              environment,
              value,
              operation.request,
              request.params.name +
                [...position.site, key]
                  .map(segment => '.' + JSON.stringify(String(segment)))
                  .join(''),
            ),
          );
        }
        return bound.get(value);
      }
      if (value instanceof RelayServerValue) {
        // The request's own read: the value, or the evaluation to wait for.
        try {
          return execution.handOff(value, null);
        } catch (thrown: unknown) {
          if (!isPromise(thrown)) {
            throw thrown;
          }
          pending.push(thrown);
          return undefined;
        }
      }
      if (value === null && record != null) {
        // An incremental payload's error paths are relative to its path.
        const relative = path.slice(item.path?.length ?? 0);
        (RelayModernRecord.getErrors(record, storageKey) ?? []).forEach(
          fieldError =>
            errors.push({message: fieldError.message, path: relative}),
        );
        return null;
      }
      // A server value already written over its placeholder.
      return isServerValue ? value : undefined;
    };
    const {data, label, path} = item;
    let projected = data;
    if (data != null) {
      let position: Position = {
        dataID: root,
        path: [],
        site: [root],
        typeName: ROOT_TYPE,
      };
      if (placeholder != null && path != null) {
        // A deferred fragment's record, or a streamed item's.
        const {listStorageKey, typeName} = placeholder;
        const index = path[path.length - 1];
        const dataID =
          listStorageKey != null && typeof index === 'number'
            ? recordOf(
                data,
                typeName,
                placeholder.dataID,
                listStorageKey,
                index,
              )
            : placeholder.dataID;
        position = {
          dataID,
          path,
          site: dataID != null ? [dataID] : [],
          typeName,
        };
      }
      projected = projectObject(
        null,
        data,
        placeholder?.selections ?? clientNode.operation.selections,
        placeholder?.variables ?? clientVariables,
        position,
        readValue,
      );
    }
    if (pending.length > 0 || loading.length > 0) {
      return Promise.all([
        ...pending.map(each => each.then(null, () => {})),
        ...loading.splice(0),
      ]).then(() => place(item, placeholder, execution));
    }
    // GraphQL errors pass through unaltered (locations, extensions) where the
    // client reads their path.
    const allErrors = [
      ...(item.errors ?? []).filter(
        each => each.path == null || readsPath(projected, each.path),
      ),
      ...errors,
    ];
    const rest: {
      extensions?: PayloadExtensions,
      label?: string,
      path?: Array<string | number>,
    } = {};
    if (item.extensions != null) {
      rest.extensions = item.extensions;
    }
    if (label != null) {
      rest.label = label;
    }
    if (path != null) {
      rest.path = path;
    }
    if (allErrors.length > 0) {
      return Promise.resolve({...rest, data: projected, errors: allErrors});
    }
    return Promise.resolve(
      projected != null
        ? {...rest, data: projected}
        : label == null && item.extensions != null
          ? {data: null, extensions: item.extensions}
          : null,
    );
  };

  let lateErrors = null;
  const started: ServerExecution = startServerExecution(
    environment,
    operation,
    options?.signal,
    {
      caller: 'executeClientOperation',
      // Only a query may share one network source per request.
      dedupe: request.params.operationKind === 'query',
      execute: () => environment.execute({operation}),
      onEnd: failure => {
        lateErrors?.dispose();
        if (failure != null) {
          end(failure);
          return;
        }
        // The response ends after every payload, including those a payload
        // still in the queue releases. A payload whose placeholder never
        // arrived is cleared, as the server's executor clears it: it was
        // never normalized.
        const finish = () => {
          const tail = queue;
          void tail.then(() => {
            if (queue === tail) {
              waiting.clear();
              end(null);
            } else {
              finish();
            }
          });
        };
        finish();
      },
      onPayload: responses => {
        responses.forEach(response => {
          converter.convert(response).forEach(item => {
            const {label, path} = item;
            if (label != null && path != null) {
              enqueue(() => claim(item, label, path));
            } else if (
              item.data != null &&
              item.extensions?.is_normalized !== true
            ) {
              // A root payload starts over, as the executor does: the
              // placeholders, and the payloads waiting for one, are cleared.
              enqueue(() => {
                placeholders.clear();
                waiting.clear();
                return project(item, null);
              });
            } else {
              // An extensions-only payload, which the executor does not treat
              // as a root payload. An already normalized one fails the
              // request: it cannot be projected.
              enqueue(() => project(item, null));
            }
          });
        });
      },
    },
  );
  const {execution, first} = started;
  first.catch(() => {});
  // While the request is open, a delivered RSC field whose module fails is
  // sent as null plus a field error, as a server query's handoff does. A
  // query only: a normalized payload re-runs a mutation's updater.
  const store = environment.getStore();
  if (
    request.params.operationKind === 'query' &&
    store instanceof RelayModernStore &&
    !execution.done
  ) {
    lateErrors = store.observeUpdatedRecordIDs(updatedRecordIDs => {
      const records: {[dataID: DataID]: {[key: string]: unknown}} = {};
      // Only the updated records that hold a delivered value.
      updatedRecordIDs.forEach(dataID => {
        const fields = delivered.get(dataID);
        const record = fields != null ? store.getSource().get(dataID) : null;
        if (fields == null || record == null) {
          return;
        }
        fields.forEach((path, storageKey) => {
          if (RelayModernRecord.getValue(record, storageKey) !== null) {
            return;
          }
          fields.delete(storageKey);
          const patch = records[dataID] ?? {
            __id: dataID,
            __typename: RelayModernRecord.getType(record),
          };
          const fieldErrors = (
            RelayModernRecord.getErrors(record, storageKey) ?? []
          ).map(fieldError => ({
            message: fieldError.message,
            path: [...path],
          }));
          const errorsByKey = patch.__errors;
          patch[storageKey] = null;
          patch.__errors = {
            ...(errorsByKey != null && typeof errorsByKey === 'object'
              ? errorsByKey
              : {}),
            [storageKey]: fieldErrors,
          };
          records[dataID] = patch;
        });
        if (fields.size === 0) {
          delivered.delete(dataID);
        }
      });
      if (Object.keys(records).length > 0) {
        enqueue(() => emit({data: records, extensions: {is_normalized: true}}));
      }
    });
  }
  return head;
}

module.exports = {executeClientOperation};
