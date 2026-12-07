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

import type {RelayServerValue} from './RelayRscFieldHandler';
import type {ServerQueryExecution} from './serverQueryExecutions';
import type {Disposable, IEnvironment, RequestDescriptor} from 'relay-runtime';
import type {ServerValueDescriptor} from 'relay-runtime/util/RelayConcreteNode';

const {rootNormalizationVariables, rootRef} = require('./RelayRscFieldBinding');
const {writeRscField} = require('./RelayRscFieldHandler');
const {getServerQueryExecution} = require('./serverQueryExecutions');
const {
  __internal: {
    ResolverFragments: {withResolverContext},
  },
  createNormalizationSelector,
  getSingularSelector,
  isPromise,
} = require('relay-runtime');

type Evaluation =
  | {status: 'pending', entry: Entry}
  // A value that failed as a field is null.
  | {status: 'fulfilled', value: unknown};

// A pending evaluation and the requests that wait for it.
type Entry = {
  evaluated: Promise<void>,
  owners: Set<RequestDescriptor>,
  // The owners whose response may still deliver its root fragment's data.
  live: Set<RequestDescriptor>,
  // Once no owner is live: if every owner failed, nothing is written;
  // otherwise one still waiting for its data fails as a field.
  stop: (cancel: boolean) => void,
};

const evaluations: WeakMap<RelayServerValue, Evaluation> = new WeakMap();
// The pending evaluations each request waits for.
const waiting: WeakMap<RequestDescriptor, Set<Entry>> = new WeakMap();

// The executions of the requests that wait for an evaluation and have not
// failed: one of them reads its root fragment's data.
function survivor(owners: Set<RequestDescriptor>): ?ServerQueryExecution {
  return Array.from(owners)
    .map(getServerQueryExecution)
    .find(execution => execution != null && execution.error == null);
}

declare function getResolver(
  module: unknown,
  name: string,
): ?(key: {...}, args: {...}) => unknown;
function getResolver(module: unknown, name: string): unknown {
  const value =
    module != null && typeof module === 'object' ? module[name] : null;
  return typeof value === 'function' ? value : null;
}

/**
 * Evaluates a server value once its root fragment's data is complete: its
 * resolver's value, checked against the field's type, replaces the
 * placeholder at the same storage key, or a failure writes null with a field
 * error. Started as soon as the placeholder is published; every request that
 * publishes it waits for it.
 */
function evaluateServerValue(
  environment: IEnvironment,
  value: RelayServerValue,
  owner: RequestDescriptor,
): Evaluation {
  const evaluation =
    evaluations.get(value) ?? startEvaluation(environment, value, owner);
  const execution = getServerQueryExecution(owner);
  if (
    evaluation.status === 'pending' &&
    execution != null &&
    !execution.done &&
    !evaluation.entry.owners.has(owner)
  ) {
    evaluation.entry.owners.add(owner);
    evaluation.entry.live.add(owner);
    const entries = waiting.get(owner) ?? new Set<Entry>();
    waiting.set(owner, entries);
    entries.add(evaluation.entry);
  }
  // With no open request to deliver its root data, a value still waiting for
  // it fails, as at the end of an owning request's response.
  if (evaluation.status === 'pending' && evaluation.entry.live.size === 0) {
    evaluation.entry.stop(false);
  }
  return evaluation;
}

function startEvaluation(
  environment: IEnvironment,
  value: RelayServerValue,
  owner: RequestDescriptor,
): Evaluation {
  const {descriptor, payload, storageKey} = value;
  const {dataID} = payload;
  const responseKey = payload.handleArgs.__responseKey;
  const {fragment, pick, ref} = rootRef(value, owner);
  const selector = getSingularSelector(fragment, ref);
  // Complete when the root fragment's normalization finds all its data, a
  // `@defer`red part's included.
  const operation =
    selector != null
      ? {
          fragment: selector,
          request: owner,
          root: createNormalizationSelector(
            descriptor.normalizationFragment,
            dataID,
            rootNormalizationVariables(
              descriptor.normalizationFragment,
              fragment.name,
              selector.variables,
            ),
          ),
        }
      : null;
  const available = () =>
    operation == null || environment.check(operation).status === 'available';
  let subscription: ?Disposable = null;
  let stopWaiting: ?(error: Error) => void = null;
  const complete = new Promise<void>((resolve, reject) => {
    if (selector == null || available()) {
      resolve();
      return;
    }
    stopWaiting = reject;
    subscription = environment.subscribe(environment.lookup(selector), () => {
      if (available()) {
        stopWaiting = null;
        resolve();
      }
    });
  });
  const owners: Set<RequestDescriptor> = new Set();
  // A nested server value still pending suspends the resolver, which runs
  // again once it settles, reading through a request that has not failed. An
  // `async` resolver suspends by rejecting its promise with what it read.
  const call = (resolver: (key: {...}, args: {...}) => unknown): unknown => {
    const reader = survivor(owners.size > 0 ? owners : new Set([owner]));
    if (reader == null) {
      throw new Error('Relay: Every request for this server value failed.');
    }
    const retry = (error: unknown): unknown => {
      if (isPromise(error)) {
        return error.then(() => call(resolver));
      }
      throw error;
    };
    let result;
    try {
      result = withResolverContext(
        {
          getDataForResolverFragment(rootSelector) {
            const {data, fieldErrors, isMissingData} =
              environment.lookup(rootSelector);
            return {
              data: reader.handOff(data, rootSelector.node.name),
              fieldErrors,
              isMissingData,
            };
          },
        },
        () => resolver(ref, pick(descriptor.argumentNames)),
      );
    } catch (error: unknown) {
      return retry(error);
    }
    return isPromise(result) ? result.then(undefined, retry) : result;
  };
  let cancelled = false;
  const settle = (result: unknown) => {
    if (cancelled) {
      return;
    }
    evaluations.set(value, {
      status: 'fulfilled',
      value: result instanceof Error ? null : result,
    });
    environment.commitUpdate(store =>
      writeRscField(store.get(dataID), storageKey, result, responseKey),
    );
  };
  const evaluated: Promise<void> = complete
    .then(() => descriptor.resolverModuleProvider())
    .then(module => {
      const resolver = getResolver(module, descriptor.resolverExportName);
      if (resolver == null) {
        throw new Error(
          `Relay: The resolver module does not export \`${descriptor.resolverExportName}\`.`,
        );
      }
      return call(resolver);
    })
    .then(result => coerce(result, descriptor.valueType, descriptor))
    .then(settle, (error: unknown) =>
      settle(error instanceof Error ? error : new Error(String(error))),
    );
  const entry: Entry = {
    evaluated,
    live: new Set(),
    owners,
    stop: cancel => {
      if (cancel) {
        cancelled = true;
        evaluations.delete(value);
      }
      stopWaiting?.(
        new Error(
          `Relay: The data of the root fragment \`${fragment.name}\` did not arrive.`,
        ),
      );
      stopWaiting = null;
    },
  };
  void evaluated.finally(() => {
    subscription?.dispose();
    owners.forEach(each => waiting.get(each)?.delete(entry));
  });
  const evaluation: Evaluation = {entry, status: 'pending'};
  evaluations.set(value, evaluation);
  return evaluation;
}

// A server read: the value (null if it failed as a field), or the promise of
// it, which suspends only its reader. After its request failed, the failure.
function readServerValue(
  environment: IEnvironment,
  value: RelayServerValue,
  owner: RequestDescriptor,
): unknown {
  const execution = getServerQueryExecution(owner);
  if (execution?.error != null) {
    throw execution.error;
  }
  const evaluation = evaluateServerValue(environment, value, owner);
  if (evaluation.status === 'pending') {
    const {evaluated} = evaluation.entry;
    throw execution != null && !execution.done
      ? Promise.race([evaluated, execution.settled])
      : evaluated;
  }
  return evaluation.value;
}

function leave(entry: Entry, owner: RequestDescriptor): void {
  entry.live.delete(owner);
  if (entry.live.size === 0) {
    entry.stop(survivor(entry.owners) == null);
  }
}

// At the end of a request's response: the evaluations it still waits for, if
// any.
function endServerValues(owner: RequestDescriptor): ?Promise<unknown> {
  const entries = Array.from(waiting.get(owner) ?? []);
  entries.forEach(entry => leave(entry, owner));
  return entries.length > 0
    ? Promise.all(entries.map(entry => entry.evaluated))
    : null;
}

// After a request failed: a value no other request waits for writes nothing.
function cancelServerValues(owner: RequestDescriptor): void {
  waiting.get(owner)?.forEach(entry => leave(entry, owner));
}

// Lists, enums and non-null are checked, as are the built-in scalars (a
// finite `Float`, a 32-bit `Int`); `undefined` becomes null. A custom
// scalar's value is copied as JSON: the descriptor carries no serializer for
// it, so this is the contract server values set for custom scalars, not one
// that Relay or Flight imposes (Flight is not JSON).
function coerce(
  value: unknown,
  type: string,
  descriptor: ServerValueDescriptor,
): unknown {
  const invalid = (expected: string) =>
    new Error(
      `Relay: The resolver \`${descriptor.resolverExportName}\` must return ${expected}.`,
    );
  if (type.endsWith('!')) {
    // A custom scalar's JSON copy may be null.
    const result =
      value != null ? coerce(value, type.slice(0, -1), descriptor) : null;
    if (result == null) {
      throw invalid(`a non-null \`${type}\``);
    }
    return result;
  }
  if (value == null) {
    return null;
  }
  if (type.startsWith('[')) {
    if (!Array.isArray(value)) {
      throw invalid(`a list \`${type}\``);
    }
    return value.map(item => coerce(item, type.slice(1, -1), descriptor));
  }
  const kind = descriptor.valueEnum != null ? 'string' : SCALARS.get(type);
  if (
    (kind != null && typeof value !== kind) ||
    (kind === 'number' && !Number.isFinite(value)) ||
    (type === 'Int' &&
      !(
        Number.isInteger(value) &&
        Number(value) >= -(2 ** 31) &&
        Number(value) < 2 ** 31
      )) ||
    (descriptor.valueEnum != null &&
      !descriptor.valueEnum.some(name => name === value))
  ) {
    throw invalid(`a \`${type}\``);
  }
  const json = JSON.stringify(value);
  if (json == null) {
    throw invalid(`a JSON \`${type}\``);
  }
  return JSON.parse(json);
}

const SCALARS = new Map([
  ['Boolean', 'boolean'],
  ['Float', 'number'],
  ['ID', 'string'],
  ['Int', 'number'],
  ['String', 'string'],
]);

module.exports = {
  cancelServerValues,
  endServerValues,
  evaluateServerValue,
  readServerValue,
};
