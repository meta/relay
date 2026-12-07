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
import type {
  Disposable,
  GraphQLResponse,
  IEnvironment,
  OperationDescriptor,
} from 'relay-runtime';

const SuspenseResource = require('../SuspenseResource');
const {
  RelayRscLeaf,
  getHandoffOperation,
  getRelayHandoff,
} = require('./RelayHandoff');
const {
  startTransition,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
} = require('react');
const {
  __internal: {fetchQueryDeduped},
  Environment,
  FRAGMENT_OWNER_KEY,
  Observable,
} = require('relay-runtime');

const subscribeNever = () => () => {};
const notHydrating = () => false;

type HandoffRoot = {
  // Its handoff's `id`.
  readonly id: string,
  readonly operation: OperationDescriptor,
  // 'new' until a render executes it, 'running' while an execution
  // publishes its payloads, then 'idle'.
  status: 'new' | 'running' | 'idle',
  // Why its server query failed, if it did; reads of the root throw it.
  error: ?Error,
  // Notifies the Store's subscribers of records published during render
  // (see `executeHandoff`); the reader's layout effect calls it.
  notify: ?() => void,
  // Publishes the payloads a hydrating render's execution holds (see
  // `executeHandoff`); a reader's commit calls it, once it subscribed.
  release: ?() => void,
};

// What this module keeps for an Environment: the root of each handoff its
// readers read, and the owned copy of each reference, or list of references,
// they read (see `withOwner`).
type HandoffState = {
  readonly roots: WeakMap<RelayHandoff, HandoffRoot>,
  readonly owned: WeakMap<{...} | ReadonlyArray<unknown>, unknown>,
};

// A root's data is retained from its first execution for as long as its
// handoff can be rendered: until the handoff, a value of the Flight response
// that a page, a cached page or a cached Cell holds, is garbage-collected. So,
// as for a `PreloadedQuery` and whoever disposes of it, whoever holds the
// response decides how long its data stays. Nothing this module or the Store
// keeps may refer to a handoff, or it would never be released.
const retains: ?FinalizationRegistry<Disposable> =
  typeof FinalizationRegistry === 'function'
    ? new FinalizationRegistry(retain => retain.dispose())
    : null;

// The handoff whose root owns each request, so that a reference to a fragment
// the root's records spread executes the root in any Environment. Weak: the
// Store keeps the request of each operation it retains.
const handoffsByOwner: WeakMap<{...}, WeakRef<RelayHandoff>> = new WeakMap();

const states: WeakMap<IEnvironment, HandoffState> = new WeakMap();

function getState(environment: IEnvironment): HandoffState {
  let state = states.get(environment);
  if (state == null) {
    state = {
      owned: new WeakMap(),
      roots: new WeakMap(),
    };
    states.set(environment, state);
  }
  return state;
}

function getRoot(
  environment: IEnvironment,
  handoff: RelayHandoff,
): HandoffRoot {
  const state = getState(environment);
  let root = state.roots.get(handoff);
  if (root == null) {
    root = {
      error: null,
      id: handoff.id,
      notify: null,
      operation: getHandoffOperation(handoff),
      release: null,
      status: 'new',
    };
    state.roots.set(handoff, root);
    handoffsByOwner.set(root.operation.request, new WeakRef(handoff));
  }
  return root;
}

// A payload's data as the client normalizes it: each React node in it is an
// RSC field's value, wrapped as a `RelayRscLeaf`.
function wrapRscNodes(value: unknown): unknown {
  if (value == null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(wrapRscNodes);
  }
  if (typeof value.$$typeof === 'symbol') {
    return new RelayRscLeaf(value);
  }
  const copy: {[key: string]: unknown} = {};
  Object.keys(value).forEach(key => {
    copy[key] = wrapRscNodes(value[key]);
  });
  return copy;
}

// A payload as the client's executor reads it: each React node in its data is
// an RSC field's value (see `wrapRscNodes`).
declare function wrapPayload(payload: RelayHandoffPayload): GraphQLResponse;
function wrapPayload(payload: RelayHandoffPayload): unknown {
  return payload.data == null
    ? payload
    : {...payload, data: wrapRscNodes(payload.data)};
}

/**
 * Executes a handoff root as Relay executes a network response: its payloads
 * go to the Environment's executor, which normalizes them with the root's
 * operation and runs their handlers, `@defer`, `@stream` and `@module`
 * followups. The first render of a root executes the payloads that are already
 * here before it reads, and notifies the Store's subscribers after it.
 */
function executeHandoff(
  environment: IEnvironment,
  handoff: RelayHandoff,
  root: HandoffRoot,
  hydrating: boolean,
): void {
  // No longer 'new', even when this joins an execution of its request that
  // is already running (whose source then publishes instead).
  root.status = 'idle';
  const retain = environment.retain(root.operation);
  retains?.register(handoff, retain, root);
  // Read here, so that no closure below refers to the handoff.
  const firstPayload = handoff.payload;
  const firstNext = handoff.next;
  // Notifying subscribers during render would update other components while
  // this one renders. (Other Environments, e.g. an actor's in a
  // MultiActorEnvironment, have no such scope: payloads already here publish,
  // and without a scheduler notify, during the render.)
  const deferNotify = environment instanceof Environment ? environment : null;
  let synchronous = deferNotify != null;
  const execute = () => {
    fetchQueryDeduped(environment, root.operation.request.identifier, () =>
      environment.executeWithSource({
        operation: root.operation,
        source: Observable.create(sink => {
          let active = true;
          // A hydrating render shows what the server rendered: the handoff's
          // payloads, and the later ones without which the root's data is
          // missing (the server render showed nothing else either: its
          // readers also hydrate). The payloads after those wait until a
          // reader of the root commits, or, if none does, for as long as
          // Relay keeps the data of a render that never commits. On the
          // server, where nothing commits, the execution ends there instead.
          let held: ?Array<() => void> = null;
          let holding = hydrating;
          if (holding) {
            const hold = new SuspenseResource(() => ({
              dispose: () => {
                const waiting = held ?? [];
                holding = false;
                held = null;
                if (active) {
                  startTransition(() => waiting.forEach(run => run()));
                }
              },
            }));
            hold.temporaryRetain(environment);
            root.release = () => hold.releaseTemporaryRetain();
          }
          const step = (run: () => void) => {
            if (held != null) {
              held.push(run);
            } else if (synchronous) {
              run();
            } else {
              // In a transition: an RSC field value may still be on its way,
              // and React keeps what is already revealed while new Suspense
              // boundaries show their fallbacks.
              startTransition(run);
            }
          };
          let first = true;
          const deliver = (received: RelayHandoffPayload) => {
            const payload = wrapPayload(received);
            if (
              holding &&
              held == null &&
              !first &&
              hasData(environment, root)
            ) {
              if (environment.isServer()) {
                active = false;
                root.status = 'idle';
                sink.complete();
                return;
              }
              held = [];
            }
            first = false;
            step(() => sink.next(payload));
          };
          const follow = (next: Promise<?RelayHandoffChunk>) => {
            next.then(
              chunk => {
                if (!active) {
                  return;
                }
                if (chunk == null) {
                  step(() => {
                    root.status = 'idle';
                    sink.complete();
                  });
                  return;
                }
                deliver(chunk.payload);
                follow(chunk.next);
              },
              error => {
                if (active) {
                  const failure =
                    error instanceof Error
                      ? error
                      : new Error('Relay: The server query failed.');
                  root.error = failure;
                  step(() => {
                    root.status = 'idle';
                    sink.error(failure);
                  });
                }
              },
            );
          };
          root.status = 'running';
          if (firstPayload != null) {
            deliver(firstPayload);
          }
          follow(firstNext);
          return () => {
            active = false;
            root.status = 'idle';
          };
        }),
      }),
    ).subscribe({
      // The root's readers throw its failure, and it keeps no data.
      error: (error: Error) => {
        root.error = error;
        retains?.unregister(root);
        retain.dispose();
      },
    });
  };
  if (deferNotify != null) {
    const notify = deferNotify.__runWithDeferredNotify(execute);
    synchronous = false;
    root.notify = notify;
    if (!environment.isServer()) {
      setTimeout(notify, 0);
    }
  } else {
    execute();
  }
}

// Whether the Store has a root's data.
function hasData(environment: IEnvironment, root: HandoffRoot): boolean {
  const store = environment.getStore();
  return (
    store.check(root.operation, {
      operationLoader: store.getOperationLoader(),
    }).status !== 'missing'
  );
}

// The handoff whose root owns a reference to a fragment its records spread.
function getSpreadHandoff(fragmentRef: unknown): ?RelayHandoff {
  const owner =
    fragmentRef != null && typeof fragmentRef === 'object'
      ? fragmentRef[FRAGMENT_OWNER_KEY]
      : null;
  return owner != null && typeof owner === 'object'
    ? handoffsByOwner.get(owner)?.deref()
    : null;
}

function getHandoffs(
  fragmentRef: unknown,
  getHandoff: (fragmentRef: unknown) => ?RelayHandoff = getRelayHandoff,
): ?ReadonlyArray<RelayHandoff> {
  if (Array.isArray(fragmentRef)) {
    let handoffs: ?Array<RelayHandoff> = null;
    for (let ii = 0; ii < fragmentRef.length; ii++) {
      const handoff = getHandoff(fragmentRef[ii]);
      if (handoff != null) {
        handoffs = handoffs ?? [];
        handoffs.push(handoff);
      }
    }
    return handoffs;
  }
  const handoff = getHandoff(fragmentRef);
  return handoff == null ? null : [handoff];
}

// The reference a fragment reads from: owned by its root's request.
function withOwner(environment: IEnvironment, fragmentRef: unknown): unknown {
  if (fragmentRef == null || typeof fragmentRef !== 'object') {
    return fragmentRef;
  }
  const {owned} = getState(environment);
  let copy = owned.get(fragmentRef);
  if (copy === undefined) {
    if (Array.isArray(fragmentRef)) {
      copy = fragmentRef.map((item: unknown) => withOwner(environment, item));
    } else {
      const handoff = getRelayHandoff(fragmentRef);
      if (handoff == null) {
        return fragmentRef;
      }
      const {__handoff: _handoff, ...ref} = fragmentRef;
      const owner = getRoot(environment, handoff).operation.request;
      copy = {...ref, __fragmentOwner: owner};
    }
    owned.set(fragmentRef, copy);
  }
  return copy;
}

/**
 * Lets `useFragment` read a fragment reference a server component handed
 * off: executes the payloads it carries in this Environment (once per root),
 * whose data then stays retained as long as the handoff can be rendered, and
 * suspends while deferred records it needs are on their way. Ordinary
 * references are returned unchanged.
 */
hook useRelayHandoff(environment: IEnvironment, fragmentRef: unknown): unknown {
  const handoffs = getHandoffs(fragmentRef);
  // The roots this reader reads: those it was handed, or those whose data
  // spread the fragments it reads.
  const read = handoffs ?? getHandoffs(fragmentRef, getSpreadHandoff);
  // Whether this render hydrates the server's HTML: React reads the server
  // snapshot only then (and on the server). Both snapshots are the same, so
  // nothing renders again after hydration.
  let hydrating = false;
  useSyncExternalStore(subscribeNever, notHydrating, () => {
    hydrating = true;
    return false;
  });
  // An ordinary reference costs only the checks above: a store that never
  // changes, and effects whose dependencies never change.
  let key: ?string = null;
  if (read != null) {
    read.forEach(handoff => {
      const root = getRoot(environment, handoff);
      // A reader of a spread fragment leaves a failure to the reader of the
      // root's own fragment.
      if (handoffs != null && root.error != null) {
        throw root.error;
      }
      if (root.status === 'new') {
        executeHandoff(environment, handoff, root, hydrating);
      }
      // A chunk that had already failed (a settled Flight promise) fails the
      // root while it executes.
      if (handoffs != null && root.error != null) {
        throw root.error;
      }
      const id = root.operation.request.identifier;
      key = key == null ? id : `${key} ${id}`;
    });
  }
  useLayoutEffect(() => {
    (read ?? []).forEach(handoff => {
      const root = getRoot(environment, handoff);
      const notify = root.notify;
      root.notify = null;
      notify?.();
    });
    // `environment` and `key` identify the roots.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [environment, key]);
  // Once the readers this commit mounted subscribed, so that they get the
  // payloads a hydrating render held in a transition, as readers already on
  // screen do.
  useEffect(() => {
    if (read != null) {
      const roots = read.map(handoff => getRoot(environment, handoff));
      queueMicrotask(() =>
        roots.forEach(root => {
          const release = root.release;
          root.release = null;
          release?.();
        }),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [environment, key]);

  if (handoffs == null) {
    return fragmentRef;
  }
  return withOwner(environment, fragmentRef);
}

module.exports = useRelayHandoff;
