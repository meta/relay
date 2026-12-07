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

// The execution of a server query, which a client-rooted operation shares.

import type {RelayServerPayloadTarget} from './RelayServerHandoff';
import type {ServerQuerySignal} from './serverQuery';
import type {ServerQueryExecution} from './serverQueryExecutions';
import type {
  DataID,
  GraphQLResponse,
  GraphQLSingularResponse,
  IEnvironment,
  OperationDescriptor,
  Subscription,
  Variables,
} from 'relay-runtime';
import type {IncrementalDeliveryResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type RelayObservable from 'relay-runtime/network/RelayObservable';
import type {
  OperationLoader,
  Record,
  RecordSource,
} from 'relay-runtime/store/RelayStoreTypes';
import type {
  NormalizationLinkedField,
  NormalizationSelection,
} from 'relay-runtime/util/NormalizationNode';

const RelayServerHandoff = require('./RelayServerHandoff');
const {cancelServerValues, endServerValues} = require('./RelayServerValues');
const {registerServerQueryExecution} = require('./serverQueryExecutions');
const {
  __internal: {
    RelayIncrementalDeliveryConverter,
    fetchQueryDeduped,
    getLocalVariables,
  },
  Observable,
  Record: RelayModernRecord,
  getModuleOperationKey,
  getStorageKey,
  isPromise,
} = require('relay-runtime');

export type ServerExecutionHooks = {
  // The API its errors name.
  readonly caller: string,
  // Whether executions of the same request share one network execution
  // (queries only).
  readonly dedupe: boolean,
  readonly execute: () => RelayObservable<GraphQLResponse>,
  // After each payload is published and handed off.
  readonly onPayload: (
    responses: ReadonlyArray<GraphQLSingularResponse>,
  ) => void,
  // Once, with the failure, or null once the request and its server values
  // completed.
  readonly onEnd: (error: ?Error) => void,
};

// A started execution: `first` settles with the first payload or the
// failure; `fail` ends the request.
export type ServerExecution = {
  readonly execution: ServerQueryExecution,
  readonly fail: (error: Error) => void,
  readonly first: Promise<void>,
};

type FieldMatch = {
  readonly field: NormalizationLinkedField,
  readonly variables: Variables,
  // The label of the `@stream` the field is under, if any.
  readonly label: ?string,
};

// The linked fields with a response key among selections, through inline
// fragments, conditions, `@defer`, `@stream`, fragment spreads and the
// `@module` branch `record` names, once its normalization has loaded.
function collectFields(
  selections: ReadonlyArray<NormalizationSelection>,
  variables: Variables,
  responseKey: string,
  label: ?string,
  matches: Array<FieldMatch>,
  record: Record,
  operationLoader: ?OperationLoader,
): void {
  selections.forEach(selection => {
    switch (selection.kind) {
      case 'LinkedField':
        if ((selection.alias ?? selection.name) === responseKey) {
          matches.push({field: selection, label, variables});
        }
        break;
      case 'Stream':
        collectFields(
          selection.selections,
          variables,
          responseKey,
          selection.label,
          matches,
          record,
          operationLoader,
        );
        break;
      case 'Condition':
        if (
          Boolean(variables[selection.condition]) === selection.passingValue
        ) {
          collectFields(
            selection.selections,
            variables,
            responseKey,
            label,
            matches,
            record,
            operationLoader,
          );
        }
        break;
      case 'ClientExtension':
      case 'Defer':
      case 'InlineFragment':
        collectFields(
          selection.selections,
          variables,
          responseKey,
          label,
          matches,
          record,
          operationLoader,
        );
        break;
      case 'FragmentSpread':
        collectFields(
          selection.fragment.selections,
          getLocalVariables(
            variables,
            selection.fragment.argumentDefinitions,
            selection.args,
          ),
          responseKey,
          label,
          matches,
          record,
          operationLoader,
        );
        break;
      case 'ActorChange':
        collectFields(
          [selection.linkedField],
          variables,
          responseKey,
          label,
          matches,
          record,
          operationLoader,
        );
        break;
      case 'ModuleImport': {
        const reference = RelayModernRecord.getValue(
          record,
          getModuleOperationKey(selection.documentName),
        );
        const node =
          reference != null
            ? operationLoader?.get(
                selection.operationModuleProvider ?? reference,
              )
            : null;
        if (node != null) {
          collectFields(
            node.kind === 'Request'
              ? node.operation.selections
              : node.selections,
            node.kind === 'SplitOperation'
              ? getLocalVariables(
                  variables,
                  node.argumentDefinitions,
                  selection.args,
                )
              : variables,
            responseKey,
            label,
            matches,
            record,
            operationLoader,
          );
        }
        break;
      }
      default:
        break;
    }
  });
}

/**
 * Where a `@defer` or `@stream` payload goes in the Store: the record at its
 * path (a `@defer`), or the record, storage key and index of the list its
 * item joins (a `@stream`), found by following the path through the
 * operation's normalization and the Store. Null if the path cannot be
 * followed unambiguously.
 */
function locatePayload(
  operation: OperationDescriptor,
  source: RecordSource,
  operationLoader: ?OperationLoader,
  path: ReadonlyArray<string | number>,
  label: string,
): ?RelayServerPayloadTarget {
  let selections = operation.request.node.operation.selections;
  let variables = operation.request.variables;
  let dataID = operation.root.dataID;
  let ii = 0;
  while (ii < path.length) {
    const key = path[ii];
    const record = source.get(dataID);
    if (typeof key !== 'string' || record == null) {
      return null;
    }
    const matches: Array<FieldMatch> = [];
    collectFields(
      selections,
      variables,
      key,
      null,
      matches,
      record,
      operationLoader,
    );
    const storageKeys = new Set(
      matches.map(match => getStorageKey(match.field, match.variables)),
    );
    if (matches.length === 0 || storageKeys.size !== 1) {
      return null;
    }
    const {field} = matches[0];
    const storageKey = getStorageKey(field, matches[0].variables);
    const index = path[ii + 1];
    // As the executor tells them apart, by their label: a `@stream` item's
    // path ends at its index in the list; a `@defer` payload's at the record
    // of the deferred fragment, which may be a list item.
    if (field.plural && ii === path.length - 2 && !label.includes('$defer$')) {
      return typeof index === 'number' &&
        matches.every(match => match.label === label)
        ? {dataID, index, label, storageKey}
        : null;
    }
    let next: ?DataID;
    if (field.plural) {
      next =
        typeof index === 'number'
          ? RelayModernRecord.getLinkedRecordIDs(record, storageKey)?.[index]
          : null;
      ii += 2;
    } else {
      next = RelayModernRecord.getLinkedRecordID(record, storageKey);
      ii += 1;
    }
    if (next == null) {
      return null;
    }
    dataID = next;
    selections = field.selections;
    variables = matches[0].variables;
  }
  return {dataID, index: null, label, storageKey: null};
}

// A failed GraphQL request rejects with the GraphQL errors' messages, not
// with Relay's wrapper or the request's other details.
function toServerQueryError(error: Error): Error {
  const source: unknown = Object.getOwnPropertyDescriptor(
    error,
    'source',
  )?.value;
  const errors =
    source != null && typeof source === 'object' ? source.errors : null;
  const messages: Array<string> = [];
  if (Array.isArray(errors)) {
    errors.forEach(item => {
      const message =
        item != null && typeof item === 'object' ? item.message : null;
      if (typeof message === 'string') {
        messages.push(message);
      }
    });
  }
  return messages.length > 0 ? new Error(messages.join('\n')) : error;
}

/**
 * The execution a server query and a client-rooted operation share: one
 * request, its handoff, its server values and its lifetime.
 */
function startServerExecution(
  environment: IEnvironment,
  operation: OperationDescriptor,
  signal: ?ServerQuerySignal,
  hooks?: ServerExecutionHooks,
): ServerExecution {
  let settle: () => void = () => {};
  let resolveFirst: () => void = () => {};
  let rejectFirst: (error: Error) => void = () => {};
  const first = new Promise<void>((resolve, reject) => {
    resolveFirst = resolve;
    rejectFirst = reject;
  });
  let subscription: ?Subscription = null;
  let receivedPayload = false;
  // Payloads in graphql-js 17's incremental delivery format are handed off
  // as the label/path payloads the executor reads them as.
  const converter = new RelayIncrementalDeliveryConverter();
  let detach = () => {};
  // Any failure ends everything: the request, the handoffs, pending reads.
  const fail = (error: Error) => {
    if (execution.done) {
      return;
    }
    execution.done = true;
    execution.error = error;
    detach();
    subscription?.unsubscribe();
    cancelServerValues(operation.request);
    handoff.fail(error);
    rejectFirst(error);
    settle();
    hooks?.onEnd(error);
  };
  const handoff = new RelayServerHandoff(environment, operation, fail);
  const execution: ServerQueryExecution = {
    done: false,
    environment,
    error: null,
    handOff: (data, site) => {
      try {
        return handoff.handOff(data, site);
      } catch (error: unknown) {
        // A pending server value suspends its reader alone.
        if (isPromise(error)) {
          throw error;
        }
        fail(error instanceof Error ? error : new Error(String(error)));
        throw error;
      }
    },
    operation,
    settled: new Promise(resolve => {
      settle = resolve;
    }),
  };
  registerServerQueryExecution(execution);

  const caller = hooks?.caller ?? 'serverQuery';
  const cancelled = () =>
    fail(new Error(`${caller}: The request was cancelled.`));
  if (signal?.aborted === true) {
    cancelled();
  } else {
    signal?.addEventListener('abort', cancelled, {once: true});
    detach = () => signal?.removeEventListener?.('abort', cancelled);
    // Through `fetchQueryDeduped`, so that fragment reads see the request as
    // active while its `@defer` payloads are on their way, and calls with the
    // same variables share it; each call's signal cancels only its own.
    // The request ends at EOF, or at a payload marked final.
    const complete = () => {
      if (execution.done) {
        return;
      }
      if (!receivedPayload && !handoff.isAvailable()) {
        fail(
          new Error(
            `${caller}: \`${operation.request.node.params.name}\` completed without data.`,
          ),
        );
        return;
      }
      // The request completes once its server values are written.
      handoff.claimServerValues();
      const pendingValues = endServerValues(operation.request);
      if (pendingValues != null) {
        pendingValues.then(complete, complete);
        return;
      }
      handoff.complete();
      if (!execution.done) {
        execution.done = true;
        detach();
        resolveFirst();
        settle();
        hooks?.onEnd(null);
      }
    };
    const executeOperation =
      hooks?.execute ??
      // A query that already executed in this request reads the Store.
      (() =>
        handoff.isAvailable()
          ? Observable.create(sink => sink.complete())
          : environment.execute({operation}));
    (hooks?.dedupe === false
      ? executeOperation()
      : fetchQueryDeduped(
          environment,
          operation.request.identifier,
          executeOperation,
        )
    ).subscribe({
      complete,
      error: error => fail(toServerQueryError(error)),
      next: response => {
        if (execution.done) {
          return;
        }
        // A failure while handling a payload fails the request.
        try {
          const responses = Array.isArray(response) ? response : [response];
          // An extensions-only payload or an empty batch delivers no data.
          if (responses.some(item => item.data != null)) {
            receivedPayload = true;
          }
          const ended = !environment.isRequestActive(
            operation.request.identifier,
          );
          // Each payload goes to the roots whose data has its place.
          const source = environment.getStore().getSource();
          const operationLoader = handoff.getModuleLoader();
          responses.forEach(response => {
            const delivered:
              GraphQLSingularResponse | IncrementalDeliveryResponse = response;
            const pending = delivered.pending;
            if (pending != null) {
              handoff.announce(
                pending.flatMap(({label, path}) => {
                  const target =
                    label != null
                      ? locatePayload(
                          operation,
                          source,
                          operationLoader,
                          path,
                          label,
                        )
                      : null;
                  return target != null ? [target] : [];
                }),
              );
            }
          });
          handoff.receive(
            responses.flatMap(response =>
              converter.convert(response).map(item => {
                const {label, path} = item;
                return {
                  root: label == null && item.data != null,
                  target:
                    label != null && Array.isArray(path)
                      ? locatePayload(
                          operation,
                          source,
                          operationLoader,
                          path,
                          label,
                        )
                      : null,
                };
              }),
            ),
          );
          hooks?.onPayload(responses);
          if (receivedPayload) {
            resolveFirst();
          }
          if (ended) {
            complete();
          }
        } catch (error: unknown) {
          fail(error instanceof Error ? error : new Error(String(error)));
        }
      },
      // Before the source runs, so that a payload delivered while subscribing
      // can cancel the request it fails.
      start: started => {
        subscription = started;
      },
    });
  }
  return {execution, fail, first};
}

module.exports = {startServerExecution};
