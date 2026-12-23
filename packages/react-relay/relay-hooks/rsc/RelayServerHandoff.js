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

import type {
  RelayHandoff,
  RelayHandoffChunk,
  RelayHandoffPayload,
} from './RelayHandoff';
import type {RscReadSite} from './RelayRscFieldBinding';
import type {JSResourceReference} from 'JSResourceReference';
import type {
  DataID,
  IEnvironment,
  NormalizationSplitOperation,
  OperationDescriptor,
  OperationLoader,
  PayloadError,
  Variables,
} from 'relay-runtime';
import type {
  Record,
  RecordSource as RecordSourceType,
} from 'relay-runtime/store/RelayStoreTypes';
import type {
  NormalizationModuleImport,
  NormalizationRootNode,
  NormalizationSelection,
} from 'relay-runtime/util/NormalizationNode';

const {getHandoffOperation, someModuleImport} = require('./RelayHandoff');
const {bindRscFieldValue, getRscModuleLoad} = require('./RelayRscFieldBinding');
const {
  RelayRscFieldValue,
  RelayServerValue,
} = require('./RelayRscFieldHandler');
const {evaluateServerValue, readServerValue} = require('./RelayServerValues');
const invariant = require('invariant');
const {
  __internal: {generateTypeID, getLocalArgumentDefault, getLocalVariables},
  FRAGMENT_OWNER_KEY,
  FRAGMENTS_KEY,
  Record: RelayModernRecord,
  getModuleComponentKey,
  getModuleOperationKey,
  getStorageKey,
  isPromise,
  stableCopy,
} = require('relay-runtime');

type Path = ReadonlyArray<string | number>;

/**
 * Where a payload the server received goes in the server's Store: the record
 * a `@defer` payload's data is at, or, for a `@stream` item, the record and
 * storage key of its list and its index.
 */
export type RelayServerPayloadTarget = {
  readonly label: string,
  readonly dataID: DataID,
  readonly storageKey: ?string,
  readonly index: ?number,
};

type ClientFragment = {
  readonly normalization: NormalizationSplitOperation,
  // The exports of its generated providers module.
  readonly providers: ?{readonly [name: string]: unknown},
  readonly rootVariables: ReadonlyArray<string>,
};

type SentHandoff = {...RelayHandoff, readonly fragment: unknown};
type SentChunk = RelayHandoffChunk;

// Where a later payload goes in a root's data: the record of a `@defer`, or
// the list of a `@stream` (`storageKey`), and its path from the root.
type Placeholder = {
  readonly label: string,
  readonly dataID: DataID,
  readonly storageKey: ?string,
  readonly path: Path,
  readonly selections: ReadonlyArray<NormalizationSelection>,
  readonly variables: Variables,
};

type Visit = {
  readonly selections: ReadonlyArray<NormalizationSelection>,
  readonly variables: Variables,
};

type Link = {
  readonly plural: boolean,
  readonly storageKey: string,
  readonly visits: Array<Visit>,
};

type PayloadRead = {...Read, readonly payload: RelayHandoffPayload};

// `commit(again)` registers the payload's placeholders; `again` when the
// payload was read again (e.g. once a `@module` loaded), whose placeholders
// may include ones the first read could not see.
type Built = ?{...PayloadRead, readonly commit: (again: boolean) => void};

type Root = {
  // Its handoff's `id`.
  readonly id: string,
  readonly dataID: DataID,
  readonly name: string,
  readonly selections: ReadonlyArray<NormalizationSelection>,
  readonly variables: Variables,
  // The query's own data, read only to claim the server values it selects.
  readonly claims: boolean,
  readonly placeholders: Array<Placeholder>,
  handoff: ?SentHandoff,
  // Its payloads leave in order: one still waiting for a server value or a
  // `@module` normalization holds back the ones after it.
  queue: Promise<void>,
  settleNext: ?(result: ?SentChunk | Error) => void,
  ended: boolean,
  // Reads its next payload again once the server received another payload:
  // the data it is missing may be in it.
  resume: ?() => void,
  // How many of its payloads are waiting in `queue`.
  waiting: number,
  // The `@defer` payloads sent to it, by label and record.
  readonly deferred: Set<string>,
};

// What one read finds.
type Read = {
  readonly errors: Array<PayloadError>,
  // The server values it waits for, and the `@module` normalizations.
  readonly pending: Array<Promise<unknown>>,
  // Each writes a pending server value into the payload once it settled.
  readonly fills: Array<() => void>,
  readonly loads: Array<Promise<unknown>>,
  // Whether data it selects is not in the Store yet (e.g. a `@defer` of the
  // server query's own is still on its way).
  missing: boolean,
  readonly placeholders: Array<Placeholder>,
};

let nextSessionID = 0;
const sessionPrefix = Math.random().toString(36).slice(2);

function placeholderKey(placeholder: Placeholder): string {
  const {dataID, label, path, storageKey} = placeholder;
  return `${label}\n${dataID}\n${storageKey ?? ''}\n${path.join('.')}`;
}

function pending(root: Root): Promise<?SentChunk> {
  const promise = new Promise<?SentChunk>((resolve, reject) => {
    root.settleNext = result => {
      if (result instanceof Error) {
        reject(result);
      } else {
        resolve(result);
      }
    };
  });
  // A client that never reads the rest must not cause an unhandled rejection.
  promise.catch(() => {});
  return promise;
}

// A copy of a normalization in which each provider function `references`
// names is replaced by its client reference.
function withProviderReferences(
  value: unknown,
  references: ReadonlyMap<unknown, unknown>,
): unknown {
  if (Array.isArray(value)) {
    const items = value.map(item => withProviderReferences(item, references));
    return items.some((item, index) => item !== value[index]) ? items : value;
  }
  if (value == null || typeof value !== 'object') {
    return references.has(value) ? references.get(value) : value;
  }
  const copy: {[key: string]: unknown} = {};
  let changed = false;
  Object.keys(value).forEach(key => {
    copy[key] = withProviderReferences(value[key], references);
    changed = changed || copy[key] !== value[key];
  });
  return changed ? copy : value;
}

// The normalization of each client fragment as handoffs send it.
const wireNormalizations: WeakMap<NormalizationSplitOperation, unknown> =
  new WeakMap();

// Where a value nested at `segment` (a key or a list item's ID) is read.
function readSite(site: ?RscReadSite, segment: unknown): ?RscReadSite {
  return site != null && typeof segment === 'string'
    ? site + '.' + JSON.stringify(segment)
    : site;
}

/**
 * Hands off a server query's client fragments: each root a server component
 * passes to a client component gets the GraphQL payloads the server
 * received, as the client fragment's normalization reads them. The first is
 * read from the Store when the root is handed off; each later `@defer` or
 * `@stream` payload the server receives that falls in a root's data goes to
 * that root with its label and its path from the root. Each payload's data
 * is read from the Store at that payload's place, so what only the server
 * selects stays on the server, an RSC field's value is the element it binds,
 * and a server value is its value: a payload whose server value is still
 * evaluating waits for it.
 */
class RelayServerHandoff {
  // How many records reads visited (for tests and diagnostics).
  static visitCount: number = 0;

  _environment: IEnvironment;
  _operation: OperationDescriptor;
  _clientFragments: Map<string, ClientFragment>;
  _roots: Map<string, Root> = new Map();
  // The RSC field values bound for the request, by record and storage key:
  // every root that reads one hands off the same element.
  _rscValues: Map<string, {readonly value: unknown, readonly wire: unknown}> =
    new Map();
  _copies: WeakMap<{...}, unknown> = new WeakMap();
  // The client reference for each `@module` provider function of the
  // request's normalization and of its client fragments' (see
  // `_wireNormalization`).
  _providerReferences: Map<unknown, unknown> = new Map();
  // The client references the client fragments' providers modules export.
  _providerExports: Map<string, unknown> = new Map();
  // What the operation loader's `load` resolved, by reference: its `get`
  // need not return it.
  _loadedModules: Map<
    unknown,
    Promise<?NormalizationRootNode> | NormalizationRootNode,
  > = new Map();
  // Without module providers: the normalization the client reads for a
  // `@module` operation whose fragment reaches an RSC field, by the name a
  // record holds.
  _moduleNormalizations: {
    readonly [reference: string]: NormalizationSplitOperation,
  };
  // The `@defer` payloads the server received, by label and record: a root
  // handed off later gets them after its first payload.
  _arrived: Set<string> = new Set();
  // Whether the server's responses are in GraphQL's incremental delivery
  // format, and the `@defer` fragments they announced, by label and record
  // (see `_sendArrived`).
  _announcing: boolean = false;
  _announced: Set<string> = new Set();
  _sessionID: string;
  _onError: (error: Error) => void;
  _done: boolean = false;
  _error: ?Error = null;
  // The query's own data, when it selects server values: reading it claims
  // them for the request, which completes once they are written.
  _claims: ?Root = null;

  constructor(
    environment: IEnvironment,
    operation: OperationDescriptor,
    onError: (error: Error) => void,
  ) {
    this._environment = environment;
    this._onError = onError;
    this._operation = operation;
    this._sessionID = `${sessionPrefix}${nextSessionID++}`;
    this._clientFragments = new Map();
    this._moduleNormalizations =
      operation.request.node.serverHandoff?.moduleNormalizations ?? {};
    (operation.request.node.serverHandoff?.clientFragments ?? []).forEach(
      entry => {
        const providers = entry.moduleProviders;
        this._clientFragments.set(entry.fragment.name, {
          normalization: entry.normalization,
          providers,
          rootVariables: entry.rootVariables ?? [],
        });
        if (providers != null) {
          Object.keys(providers).forEach(key => {
            this._providerExports.set(key, providers[key]);
          });
        }
      },
    );
    this._addProviderReferences(operation.request.node.operation.selections);
    this._clientFragments.forEach(({normalization}) =>
      this._addProviderReferences(normalization.selections),
    );
  }

  // Copies the arrays and plain objects (the Reader's data) that hold
  // fragment references; anything else, such as a Relay Resolver's value, is
  // returned as it is. `site`: where a server component reads `value`, which
  // keys the RSC field values in it.
  handOff(value: unknown, site: ?RscReadSite = null): unknown {
    if (value instanceof RelayServerValue) {
      return readServerValue(this._environment, value, this._operation.request);
    }
    if (value instanceof RelayRscFieldValue) {
      const owner = this._operation.request;
      return bindRscFieldValue(this._environment, value, owner, site);
    }
    if (value == null || typeof value !== 'object') {
      return value;
    }
    const cached = this._copies.get(value);
    if (cached != null) {
      return cached;
    }
    let result: unknown = value;
    if (Array.isArray(value)) {
      const items: ReadonlyArray<unknown> = value;
      const copy = items.map(item =>
        this.handOff(
          item,
          readSite(
            site,
            item != null && typeof item === 'object' ? item.__id : null,
          ),
        ),
      );
      if (copy.some((item, index) => item !== items[index])) {
        result = copy;
      }
    } else if (value.constructor === Object) {
      result = this._handOffObject(value, site);
    }
    this._copies.set(value, result);
    return result;
  }

  _handOffObject(
    value: {readonly [key: string]: unknown},
    site: ?RscReadSite,
  ): {...} {
    const fragments = value[FRAGMENTS_KEY];
    let changed = fragments != null;
    const copy: {[key: string]: unknown} = {};
    Object.keys(value).forEach(key => {
      if (key !== FRAGMENTS_KEY && key !== FRAGMENT_OWNER_KEY) {
        copy[key] = this.handOff(value[key], readSite(site, key));
        changed = changed || copy[key] !== value[key];
      }
    });
    if (!changed) {
      return value;
    }
    const owner = value[FRAGMENT_OWNER_KEY];
    if (fragments != null && typeof fragments === 'object') {
      const names = Object.keys(fragments);
      const name = names.length === 1 ? names[0] : null;
      const id = value.__id;
      if (
        owner === this._operation.request &&
        name != null &&
        typeof id === 'string' &&
        this._clientFragments.has(name)
      ) {
        // A client reference is a plain object (React Flight passes only
        // plain objects to client components) with no owner: the client
        // reads it as owned by its root's request.
        copy[FRAGMENTS_KEY] = fragments;
        copy.__handoff = this._handoffFor(id, name, fragments[name]);
      } else {
        Object.defineProperty(copy, FRAGMENTS_KEY, {value: fragments});
        Object.defineProperty(copy, FRAGMENT_OWNER_KEY, {value: owner});
      }
    }
    return copy;
  }

  /**
   * Records the `@defer` fragments a response in GraphQL's incremental
   * delivery format announced, before its payloads are received.
   */
  announce(targets: ReadonlyArray<RelayServerPayloadTarget>): void {
    this._announcing = true;
    targets.forEach(target => {
      this._announced.add(`${target.label}\n${target.dataID}`);
    });
  }

  /**
   * Hands off a payload the server received, once its executor published
   * it: a root payload (no `target`) goes to each root again, whole; a
   * `@defer` or `@stream` payload to each root whose data has its place.
   */
  receive(
    payloads: ReadonlyArray<{
      readonly target: ?RelayServerPayloadTarget,
      readonly root: boolean,
    }>,
  ): void {
    if (this._done) {
      return;
    }
    try {
      this._claimServerValues();
      payloads.forEach(({root: isRoot, target}) => {
        if (target == null) {
          // A root still waiting to send its data reads it then.
          if (isRoot) {
            this._everyRoot(root => {
              if (root.waiting === 0) {
                this._sendRoot(root);
              }
            });
          }
          return;
        }
        if (target.storageKey == null) {
          this._arrived.add(`${target.label}\n${target.dataID}`);
        }
        this._everyRoot(root => this._sendTo(root, target));
      });
      this._roots.forEach(root => this._resume(root));
    } catch (error: unknown) {
      this._failRequest(
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }

  _resume(root: Root): void {
    const resume = root.resume;
    root.resume = null;
    resume?.();
  }

  _everyRoot(callback: (root: Root) => void): void {
    if (this._claims != null) {
      callback(this._claims);
    }
    this._roots.forEach(callback);
  }

  // At the end of the response, before its verdict: the request waits for
  // the pending server values its data selects.
  claimServerValues(): void {
    try {
      this._claimServerValues();
    } catch (error: unknown) {
      this._failRequest(
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }

  _claimServerValues(): void {
    if (
      this._claims != null ||
      (this._operation.request.node.serverHandoff?.serverValues ?? [])
        .length === 0
    ) {
      return;
    }
    const {dataID, node, variables} = this._operation.root;
    const claims = this._createRoot(
      dataID,
      this._operation.request.node.params.name,
      node.selections,
      variables,
      true,
    );
    this._claims = claims;
    const read: Read = {
      errors: [],
      loads: [],
      missing: false,
      fills: [],
      pending: [],
      placeholders: [],
    };
    this._read(claims, dataID, node.selections, variables, [], read);
    claims.placeholders.push(...read.placeholders);
  }

  // Fails the handoffs and the request they hand off.
  _failRequest(error: Error): void {
    this.fail(error, true);
    this._onError(error);
  }

  complete(): void {
    if (this._done) {
      return;
    }
    this._done = true;
    this._roots.forEach(root => {
      this._sendArrived(
        root,
        root.placeholders.filter(
          placeholder =>
            !root.deferred.has(`${placeholder.label}\n${placeholder.dataID}`),
        ),
      );
      this._end(root);
      this._resume(root);
    });
  }

  // A failed request (e.g. one `@defer` payload failed) fails only the roots
  // whose data it did not deliver: the others end normally. `everyRoot`
  // fails them all, when what was delivered may not have been handed off.
  fail(error: Error, everyRoot: boolean = false): void {
    if (this._done && this._error != null) {
      return;
    }
    this._done = true;
    const failure = __DEV__
      ? error
      : new Error('Relay: The server query failed.');
    this._error = failure;
    this._roots.forEach(root => {
      // A root still waiting to send a payload did not get its data.
      if (everyRoot || root.handoff == null || root.waiting > 0) {
        root.ended = true;
        root.settleNext?.(failure);
        root.settleNext = null;
      } else {
        this._end(root);
        this._resume(root);
      }
    });
  }

  // Ends a root after the payloads it is still sending: with the request's
  // failure if its data is incomplete.
  _end(root: Root): void {
    const end = () => {
      if (root.ended) {
        return;
      }
      if (root.waiting > 0) {
        // Payloads queued after it (e.g. a `@defer` payload a payload read
        // again found) leave first.
        root.queue = root.queue.then(end);
        return;
      }
      root.ended = true;
      const missing = this._checkComplete(root);
      root.settleNext?.(missing != null ? (this._error ?? missing) : null);
      root.settleNext = null;
    };
    if (root.waiting === 0) {
      end();
    } else {
      root.queue = root.queue.then(end);
    }
  }

  // Whether the Store has all of the operation's data.
  isAvailable(): boolean {
    // The Store's check does not see an RSC field's or a server value's slot
    // (its `rsc` handle is a client extension), so a query that selects them
    // executes again.
    const serverHandoff = this._operation.request.node.serverHandoff;
    if (
      (serverHandoff?.rsc?.length ?? 0) +
        (serverHandoff?.serverValues?.length ?? 0) >
      0
    ) {
      return false;
    }
    return (
      this._environment.getStore().check(this._operation, {
        operationLoader: this._getOperationLoader(),
      }).status === 'available'
    );
  }

  // A request that completed without a root's data (e.g. a `@defer` payload
  // that never came) will not deliver it: fail the root rather than leave
  // its readers waiting.
  _checkComplete(root: Root): ?Error {
    const {dataID, id, name, selections, variables} = root;
    let status;
    try {
      status = this._environment.getStore().check(
        getHandoffOperation({
          dataID,
          fragment: {
            argumentDefinitions: [],
            kind: 'SplitOperation',
            metadata: null,
            name,
            selections,
          },
          id,
          variables,
        }),
        {operationLoader: this.getModuleLoader()},
      ).status;
    } catch (error: unknown) {
      // A root whose data cannot be checked fails rather than counting as
      // complete.
      return error instanceof Error ? error : new Error(String(error));
    }
    return status === 'available'
      ? null
      : new Error(
          `Relay: The server query completed without the data of \`${name}\`.`,
        );
  }

  _getOperationLoader(): ?OperationLoader {
    return (
      this._environment.getOperationLoader?.() ??
      this._environment.getStore().getOperationLoader()
    );
  }

  // A operation loader, whose `get` also returns what its `load` resolved
  // for this request (an async-only loader's `get` may not).
  getModuleLoader(): ?OperationLoader {
    const loader = this._getOperationLoader();
    if (loader == null) {
      return null;
    }
    return {
      get: reference => {
        const known = this._loadedModules.get(reference);
        return (
          loader.get(reference) ?? (known instanceof Promise ? null : known)
        );
      },
      load: reference => loader.load(reference),
    };
  }

  // The client fragment's providers module exports the component and
  // operation providers of each `@module` branch it reaches, at any depth, by
  // the branch's document and fragment.
  _addProviderReferences(selections: ReadonlyArray<NormalizationSelection>) {
    someModuleImport(selections, moduleImport => {
      const branch = `${moduleImport.documentName}$${moduleImport.fragmentName}`;
      (
        [
          [moduleImport.componentModuleProvider, `component$${branch}`],
          [moduleImport.operationModuleProvider, `operation$${branch}`],
        ] as Array<
          [
            (
              | undefined
              | (() => unknown)
              | (() =>
                  | NormalizationRootNode
                  | Promise<NormalizationRootNode>
                  | JSResourceReference<NormalizationRootNode>)
            ),
            string,
          ],
        >
      ).forEach(([provider, key]) => {
        if (provider != null && this._providerExports.has(key)) {
          this._providerReferences.set(
            provider,
            this._providerExports.get(key),
          );
        }
      });
      return false;
    });
  }

  _handoffFor(dataID: DataID, name: string, args: unknown): SentHandoff {
    const clientFragment = this._clientFragments.get(name);
    if (clientFragment == null) {
      throw new Error(`Relay: Unknown client fragment \`${name}\`.`);
    }
    const {normalization, providers} = clientFragment;
    const variables: {[key: string]: unknown} = {};
    // The normalization operation's arguments are the fragment's arguments;
    // `@no_inline` operations prefix them with the fragment name.
    const prefix = `${name}$`;
    (normalization.argumentDefinitions ?? []).forEach(definition => {
      const argName = definition.name.startsWith(prefix)
        ? definition.name.slice(prefix.length)
        : definition.name;
      variables[definition.name] =
        args != null && typeof args === 'object' && Object.hasOwn(args, argName)
          ? args[argName]
          : definition.kind === 'LocalArgument'
            ? getLocalArgumentDefault(definition)
            : undefined;
    });
    const operationVariables = this._operation.request.variables;
    clientFragment.rootVariables.forEach(variable => {
      variables[variable] = operationVariables[variable];
    });
    const key = `${dataID}\n${name}\n${JSON.stringify(stableCopy(variables))}`;
    let root = this._roots.get(key);
    if (root == null) {
      // With module providers (the compiler's default without Haste), the
      // split operation holds functions, which cannot be sent to a client
      // component: each must have a client reference.
      if (
        someModuleImport(
          normalization.selections,
          ({componentModuleProvider, operationModuleProvider}) =>
            (componentModuleProvider != null &&
              !this._providerReferences.has(componentModuleProvider)) ||
            (operationModuleProvider != null &&
              !this._providerReferences.has(operationModuleProvider)),
        )
      ) {
        throw new Error(
          `Relay: \`${name}\` selects \`@module\` data whose module ` +
            'providers no generated providers module exports (one in a ' +
            '`@no_inline` fragment cannot be handed off yet).',
        );
      }
      const created = this._createRoot(
        dataID,
        normalization.name,
        normalization.selections,
        variables,
        false,
      );
      root = created;
      this._roots.set(key, created);
      created.handoff = this._handoff(
        created,
        providers == null
          ? normalization
          : this._wireNormalization(normalization),
      );
    }
    const handoff = root.handoff;
    invariant(handoff != null, 'RelayServerHandoff: Expected a handoff.');
    return handoff;
  }

  _createRoot(
    dataID: DataID,
    name: string,
    selections: ReadonlyArray<NormalizationSelection>,
    variables: Variables,
    claims: boolean,
  ): Root {
    return {
      claims,
      dataID,
      ended: false,
      handoff: null,
      id: this._sessionID + ':' + String(this._roots.size),
      name,
      deferred: new Set(),
      placeholders: [],
      queue: Promise.resolve(),
      resume: null,
      waiting: 0,
      selections,
      settleNext: null,
      variables,
    };
  }

  // The root's first payload, sent with its handoff unless it waits for a
  // server value or a `@module` normalization.
  _handoff(root: Root, fragment: unknown): SentHandoff {
    const {dataID, id, variables} = root;
    const next = pending(root);
    const first = this._readRoot(root);
    let payload = null;
    if (first.pending.length + first.loads.length === 0 && !first.missing) {
      payload =
        first.errors.length > 0
          ? {...first.payload, errors: first.errors}
          : first.payload;
      root.placeholders.push(...first.placeholders);
      this._sendArrived(root, first.placeholders);
    } else {
      this._sendRoot(root, first);
    }
    // A root handed off after the request ended (e.g. by data read once it
    // completed) ends after its payloads, as the roots that existed then did.
    if (this._done) {
      this._end(root);
    }
    const record = this._environment.getStore().getSource().get(dataID);
    const typeName = record != null ? RelayModernRecord.getType(record) : null;
    return {dataID, fragment, id, next, payload, typeName, variables};
  }

  _wireNormalization(node: NormalizationSplitOperation): unknown {
    let wire = wireNormalizations.get(node);
    if (wire === undefined) {
      wire = withProviderReferences(node, this._providerReferences);
      wireNormalizations.set(node, wire);
    }
    return wire;
  }

  // Sends a root's data whole: a root payload replaces its placeholders, as
  // the client's executor clears them.
  _sendRoot(root: Root, first: ?PayloadRead = null): void {
    let unused = first;
    this._send(root, () => {
      const read = unused ?? this._readRoot(root);
      unused = null;
      return {
        ...read,
        commit: again => {
          // The `@defer` payloads that already arrived follow a new root
          // payload; a payload read again sends only those it did not.
          const known = new Set(
            again ? root.placeholders.map(placeholderKey) : [],
          );
          root.placeholders.length = 0;
          root.placeholders.push(...read.placeholders);
          this._sendArrived(
            root,
            read.placeholders.filter(
              placeholder => !known.has(placeholderKey(placeholder)),
            ),
          );
        },
      };
    });
  }

  // The `@defer` payloads for `placeholders` that the server received before
  // the root had them, or that its responses left out: graphql-js leaves out
  // a deferred fragment whose fields earlier results all sent (unannounced in
  // its incremental delivery format, or in a plain response when it was the
  // only one), so once the request ended no payload follows any that did not
  // arrive. Its data is in the Store then, as for one that arrived.
  _sendArrived(root: Root, placeholders: ReadonlyArray<Placeholder>): void {
    placeholders.forEach(placeholder => {
      const key = `${placeholder.label}\n${placeholder.dataID}`;
      if (
        placeholder.storageKey == null &&
        (this._arrived.has(key) ||
          this._done ||
          (this._announcing && !this._announced.has(key)))
      ) {
        this._sendPlaceholder(root, placeholder, null);
      }
    });
  }

  // Sends a root the payload for `target`, at each place its data has it.
  _sendTo(root: Root, target: RelayServerPayloadTarget): void {
    root.placeholders.forEach(placeholder => {
      if (
        placeholder.label === target.label &&
        placeholder.dataID === target.dataID &&
        placeholder.storageKey == target.storageKey
      ) {
        this._sendPlaceholder(root, placeholder, target.index);
      }
    });
  }

  _sendPlaceholder(root: Root, placeholder: Placeholder, index: ?number): void {
    const {dataID, label, selections, storageKey, variables} = placeholder;
    if (storageKey == null) {
      root.deferred.add(`${label}\n${dataID}`);
    }
    this._send(root, () => {
      let at = dataID;
      let path = placeholder.path;
      if (storageKey != null) {
        // A streamed item, at its index in its list.
        const record = this._environment.getStore().getSource().get(dataID);
        const ids =
          record != null && index != null
            ? RelayModernRecord.getLinkedRecordIDs(record, storageKey)
            : null;
        const id = index != null ? ids?.[index] : null;
        if (id == null || index == null) {
          return null;
        }
        at = id;
        path = [...path, index];
      }
      const read: Read = {
        errors: [],
        loads: [],
        missing: false,
        fills: [],
        pending: [],
        placeholders: [],
      };
      const data = this._read(root, at, selections, variables, path, read);
      return {
        ...read,
        commit: () => {
          const known = new Set(root.placeholders.map(placeholderKey));
          const added = read.placeholders.filter(
            placeholder => !known.has(placeholderKey(placeholder)),
          );
          root.placeholders.push(...added);
          this._sendArrived(root, added);
        },
        payload: {data, label, path: [...path]},
      };
    });
  }

  // Sends a payload: `build` reads it now, right after the server's executor
  // published the payload it comes from, so it holds that payload's data; it
  // reads it again once the server values, `@module` normalizations and data
  // it waits for arrive. Payloads leave in order.
  _send(root: Root, build: () => Built): void {
    const built = build();
    if (built == null) {
      return;
    }
    if (root.claims) {
      // The query's own data sends nothing: reading it claimed its values.
      built.commit(false);
      return;
    }
    const attempt = (current: Built): void | Promise<void> => {
      if (root.ended || current == null) {
        return;
      }
      if (current.missing) {
        // Sent once the server received the rest; dropped if the request ends
        // first, which fails the root as incomplete.
        return this._done
          ? undefined
          : new Promise<void>(resolve => {
              root.resume = resolve;
            }).then(() => attempt(build()));
      }
      if (current.loads.length > 0) {
        // A module that fails to load fails the request.
        return Promise.all([
          ...current.pending.map(each => each.then(null, () => {})),
          ...current.loads,
        ]).then(() => attempt(build()));
      }
      if (current.pending.length > 0) {
        // A server value that fails is written as a field error.
        return Promise.all(
          current.pending.splice(0).map(each => each.then(null, () => {})),
        ).then(() => {
          current.fills.splice(0).forEach(fill => fill());
          return attempt(current);
        });
      }
      if (current !== built) {
        current.commit(true);
      }
      const {errors, payload} = current;
      const settle = root.settleNext;
      settle?.({
        next: pending(root),
        payload: errors.length > 0 ? {...payload, errors} : payload,
      });
    };
    const ready =
      !built.missing && built.pending.length + built.loads.length === 0;
    if (ready && root.waiting === 0) {
      // Nothing ahead of it: sent at once, in the order the server received
      // the payloads.
      void attempt(built);
    } else {
      root.waiting++;
      root.queue = root.queue
        .then(() => attempt(built))
        .then(null, (error: unknown) => {
          this._failRequest(
            error instanceof Error ? error : new Error(String(error)),
          );
        })
        .finally(() => {
          root.waiting--;
        });
    }
    // Its placeholders take the payloads after it: one they send at once
    // (e.g. a `@defer` payload that already arrived) follows it.
    built.commit(false);
  }

  // A root's data, from its root record.
  _readRoot(root: Root): PayloadRead {
    const read: Read = {
      errors: [],
      loads: [],
      missing: false,
      fills: [],
      pending: [],
      placeholders: [],
    };
    const {dataID, selections, variables} = root;
    const object = this._read(root, dataID, selections, variables, [], read);
    const record = this._environment.getStore().getSource().get(dataID);
    return {...read, payload: {data: record != null ? object : null}};
  }

  // A record read with `selections`, as a response has it at `path`, and the
  // records it links to.
  _read(
    root: Root,
    dataID: DataID,
    selections: ReadonlyArray<NormalizationSelection>,
    variables: Variables,
    path: Path,
    read: Read,
  ): ?{[responseKey: string]: unknown} {
    return this._readObject(
      root,
      dataID,
      [{selections, variables}],
      path,
      path,
      read,
    );
  }

  _readObject(
    root: Root,
    dataID: DataID,
    visits: ReadonlyArray<Visit>,
    path: Path,
    // Where `path` starts in the payload: errors' paths are relative to it.
    base: Path,
    read: Read,
  ): ?{[responseKey: string]: unknown} {
    RelayServerHandoff.visitCount++;
    const source = this._environment.getStore().getSource();
    const record = source.get(dataID);
    if (record == null) {
      if (record === undefined) {
        read.missing = true;
      }
      return record;
    }
    const object: {[responseKey: string]: unknown} = {};
    const links: Map<string, Link> = new Map();
    this._readFields(
      root,
      source,
      record,
      visits,
      path,
      base,
      read,
      object,
      links,
    );
    links.forEach(({plural, storageKey, visits: linkVisits}, key) => {
      if (!RelayModernRecord.hasValue(record, storageKey)) {
        read.missing = true;
        return;
      }
      if (plural) {
        const ids = RelayModernRecord.getLinkedRecordIDs(record, storageKey);
        object[key] =
          ids == null
            ? ids
            : ids.map((id, index) =>
                id == null
                  ? null
                  : this._readObject(
                      root,
                      id,
                      linkVisits,
                      [...path, key, index],
                      base,
                      read,
                    ),
              );
      } else {
        const id = RelayModernRecord.getLinkedRecordID(record, storageKey);
        object[key] =
          id == null
            ? id
            : this._readObject(
                root,
                id,
                linkVisits,
                [...path, key],
                base,
                read,
              );
      }
      if (object[key] === undefined) {
        delete object[key];
      }
    });
    return object;
  }

  // The fields a record's selections read: what the client's normalizer
  // reads from a response, including the module data of `@module` branches
  // and the inputs of Relay Resolvers. Handle fields and client extensions
  // are the client's own. A `@defer` or `@stream` adds a placeholder.
  _readFields(
    root: Root,
    source: RecordSourceType,
    record: Record,
    visits: ReadonlyArray<Visit>,
    path: Path,
    base: Path,
    read: Read,
    object: {[responseKey: string]: unknown},
    links: Map<string, Link>,
  ): void {
    const dataID = RelayModernRecord.getDataID(record);
    const readErrors = (from: Record, key: string, storageKey: string) => {
      const errors = RelayModernRecord.getErrors(from, storageKey);
      errors?.forEach(error =>
        read.errors.push({
          message: error.message,
          path: [...path.slice(base.length), key],
          ...(error.severity != null ? {severity: error.severity} : null),
        }),
      );
    };
    const implementsAbstract = (abstractKey: string) => {
      const typeRecord = source.get(
        generateTypeID(RelayModernRecord.getType(record)),
      );
      return (
        typeRecord != null &&
        RelayModernRecord.getValue(typeRecord, abstractKey) === true
      );
    };
    const visit = (
      selections: ReadonlyArray<NormalizationSelection>,
      variables: Variables,
    ): void => {
      selections.forEach(selection => {
        switch (selection.kind) {
          case 'ScalarField': {
            const storageKey = getStorageKey(selection, variables);
            const key = selection.alias ?? selection.name;
            const stored = RelayModernRecord.getValue(record, storageKey);
            if (stored === undefined) {
              read.missing = true;
            }
            // A pending server value's field is read again once it settled:
            // the rest of the payload holds the data of the server payload it
            // comes from.
            const place = (from: Record, value: unknown): void => {
              const waiting = read.pending.length;
              const placed = this._value(root, dataID, storageKey, value, read);
              if (placed !== undefined) {
                object[key] = placed;
              }
              readErrors(from, key, storageKey);
              if (read.pending.length > waiting) {
                read.fills.push(() => {
                  const current = source.get(dataID);
                  if (current != null) {
                    place(
                      current,
                      RelayModernRecord.getValue(current, storageKey),
                    );
                  }
                });
              }
            };
            place(record, stored);
            break;
          }
          case 'LinkedField': {
            const storageKey = getStorageKey(selection, variables);
            const key = selection.alias ?? selection.name;
            let link = links.get(key);
            if (link == null) {
              link = {plural: selection.plural, storageKey, visits: []};
              links.set(key, link);
            }
            link.visits.push({selections: selection.selections, variables});
            readErrors(record, key, storageKey);
            break;
          }
          case 'Condition':
            if (
              Boolean(variables[selection.condition]) === selection.passingValue
            ) {
              visit(selection.selections, variables);
            }
            break;
          case 'InlineFragment':
            if (selection.abstractKey == null) {
              if (RelayModernRecord.getType(record) === selection.type) {
                visit(selection.selections, variables);
              }
            } else if (implementsAbstract(selection.abstractKey)) {
              object[selection.abstractKey] = RelayModernRecord.getType(record);
              visit(selection.selections, variables);
            }
            break;
          case 'TypeDiscriminator':
            if (implementsAbstract(selection.abstractKey)) {
              object[selection.abstractKey] = RelayModernRecord.getType(record);
            }
            break;
          case 'FragmentSpread':
            // An RSC field's inputs stay on the server, which renders it.
            if (selection.skipCopy !== true) {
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
            // As the client's normalizer reads it: deferred, its data comes
            // in a payload of its own, at this path.
            if (selection.if != null && variables[selection.if] === false) {
              visit(selection.selections, variables);
            } else {
              read.placeholders.push({
                dataID,
                label: selection.label,
                path,
                selections: selection.selections,
                storageKey: null,
                variables,
              });
            }
            break;
          case 'Stream':
            // The items so far are read here; later ones come one by one.
            selection.selections.forEach(field => {
              if (field.kind === 'LinkedField') {
                read.placeholders.push({
                  dataID,
                  label: selection.label,
                  path: [...path, field.alias ?? field.name],
                  selections: field.selections,
                  storageKey: getStorageKey(field, variables),
                  variables,
                });
              }
            });
            visit(selection.selections, variables);
            break;
          case 'ModuleImport':
            this._readModuleImport(
              root,
              record,
              selection,
              variables,
              visit,
              object,
              read,
            );
            break;
          case 'RelayResolver':
          case 'RelayLiveResolver':
            if (selection.fragment != null) {
              visit([selection.fragment], variables);
            }
            break;
          case 'ClientEdgeToClientObject':
          case 'ClientEdgeToServerObject':
            if (selection.backingField.fragment != null) {
              visit([selection.backingField.fragment], variables);
            }
            break;
          case 'ClientExtension':
            if (root.claims) {
              visit(selection.selections, variables);
            }
            break;
          case 'ScalarHandle':
            if (root.claims && selection.copyField != null) {
              const storageKey = getStorageKey(
                {
                  alias: null,
                  args: selection.args,
                  kind: 'ScalarField',
                  name: selection.copyField,
                  storageKey: null,
                },
                variables,
              );
              this._value(
                root,
                dataID,
                storageKey,
                RelayModernRecord.getValue(record, storageKey),
                read,
              );
            }
            break;
          case 'ActorChange':
            throw new Error(
              'Relay: `@as_actor` fields cannot be handed off to a client ' +
                'component yet.',
            );
          default:
            // Handle fields: the client's normalizer and handlers make them.
            break;
        }
      });
    };
    visits.forEach(({selections, variables}) => visit(selections, variables));
  }

  // A scalar field's value as a payload has it. An RSC field's value is the
  // element it binds; a server value its value, once settled; a `@module`
  // provider function stays behind: the client's normalization has its own.
  _value(
    root: Root,
    dataID: DataID,
    storageKey: string,
    value: unknown,
    read: Read,
  ): unknown {
    if (value instanceof RelayServerValue) {
      if (root.claims) {
        evaluateServerValue(this._environment, value, this._operation.request);
        return undefined;
      }
      try {
        return readServerValue(
          this._environment,
          value,
          this._operation.request,
        );
      } catch (thrown: unknown) {
        if (!isPromise(thrown)) {
          throw thrown;
        }
        read.pending.push(thrown);
        return undefined;
      }
    }
    if (value instanceof RelayRscFieldValue) {
      if (root.claims) {
        return undefined;
      }
      const slot = `${dataID}\n${storageKey}`;
      let bound = this._rscValues.get(slot);
      if (bound == null || bound.value !== value) {
        bound = {
          value,
          wire: bindRscFieldValue(
            this._environment,
            value,
            this._operation.request,
            root.name,
          ),
        };
        this._rscValues.set(slot, bound);
      }
      // As a resolver's value: the payload waits for the field's module, so
      // one that fails to load goes in it as a field error.
      const load = getRscModuleLoad(value);
      if (load != null) {
        read.pending.push(load);
        return undefined;
      }
      return bound.wire;
    }
    return typeof value === 'function' ? undefined : value;
  }

  // A `@module` branch: the names a string-named module's record holds (the
  // client's normalization holds its own providers), then the module's data,
  // read with the operation's normalization once the operation loader has it.
  _readModuleImport(
    root: Root,
    record: Record,
    moduleImport: NormalizationModuleImport,
    variables: Variables,
    visit: (
      selections: ReadonlyArray<NormalizationSelection>,
      variables: Variables,
    ) => void,
    object: {[responseKey: string]: unknown},
    read: Read,
  ): void {
    const componentKey = getModuleComponentKey(moduleImport.documentName);
    const operationKey = getModuleOperationKey(moduleImport.documentName);
    const component = RelayModernRecord.getValue(record, componentKey);
    const reference = RelayModernRecord.getValue(record, operationKey);
    if (typeof component === 'string') {
      object[componentKey] = component;
    }
    if (typeof reference === 'string') {
      // A string-named module whose fragment reaches an RSC field: the client
      // loads the fragment's client-safe normalization, by that artifact's
      // name, as it would load the server's.
      object[operationKey] = Object.hasOwn(
        this._moduleNormalizations,
        reference,
      )
        ? `${this._moduleNormalizations[reference].name}.graphql`
        : reference;
    }
    if (reference == null) {
      return;
    }
    // The data is read with the normalization the client normalizes it with:
    // its own provider's, or, by name, the one that differs from the
    // server's when the module's fragment reaches an RSC field.
    const clientReference = moduleImport.operationModuleProvider ?? reference;
    const operationLoader = this._getOperationLoader();
    const known = this._loadedModules.get(clientReference);
    const loaded =
      operationLoader?.get(clientReference) ??
      (known instanceof Promise ? null : known);
    if (loaded == null) {
      // The query's own data claims only what its loader already has: the
      // server's executor loads the rest.
      if (operationLoader != null && !root.claims) {
        let loading = known instanceof Promise ? known : null;
        if (loading == null) {
          // A module that does not load fails the request, as it does in the
          // executor.
          loading = new Promise<?NormalizationRootNode>(resolve =>
            resolve(operationLoader.load(clientReference)),
          ).then(node => {
            if (node == null) {
              throw new Error(
                `Relay: The \`@module\` operation of \`${moduleImport.documentName}\` did not load.`,
              );
            }
            this._loadedModules.set(clientReference, node);
            return node;
          });
          // Reported where a payload waits for it.
          loading.catch(() => {});
          this._loadedModules.set(clientReference, loading);
        }
        read.loads.push(loading);
      }
      return;
    }
    const node =
      typeof clientReference === 'string' &&
      Object.hasOwn(this._moduleNormalizations, clientReference)
        ? this._moduleNormalizations[clientReference]
        : loaded;
    if (node.kind === 'Request') {
      visit(node.operation.selections, variables);
    } else {
      visit(
        node.selections,
        node.kind === 'SplitOperation'
          ? getLocalVariables(
              variables,
              node.argumentDefinitions,
              moduleImport.args,
            )
          : variables,
      );
    }
  }
}

module.exports = RelayServerHandoff;
