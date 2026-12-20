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

import type {ServerQueryExecution} from './serverQueryExecutions';
import type {
  Fragment,
  FragmentType,
  IEnvironment,
  SingularReaderSelector,
} from 'relay-runtime';

const {getServerQueryExecution} = require('./serverQueryExecutions');
const invariant = require('invariant');
const {use} = require('react');
const {
  getFragment,
  getSelector,
  handlePotentialSnapshotErrors,
} = require('relay-runtime');
const {observeFragment} = require('relay-runtime/experimental');

type HasSpread<TFragmentType> = {
  readonly $fragmentSpreads: TFragmentType,
  ...
};

// React reads a thenable whose `status` is already set without suspending,
// so a server component whose data is present renders inline in the same
// Flight row as its parent.
type SettledThenable<T> =
  | {
      readonly status: 'fulfilled',
      readonly value: T,
      then(
        onFulfilled: ?(value: T) => unknown,
        onRejected: ?(error: unknown) => unknown,
      ): void,
    }
  | {
      readonly status: 'rejected',
      readonly reason: unknown,
      then(
        onFulfilled: ?(value: T) => unknown,
        onRejected: ?(error: unknown) => unknown,
      ): void,
    };

export type ServerFragmentThenable<T> = SettledThenable<T> | Promise<T>;

function fulfilled<T>(value: T): SettledThenable<T> {
  return {
    status: 'fulfilled',
    then(onFulfilled) {
      onFulfilled?.(value);
    },
    value,
  };
}

function rejected<T>(reason: unknown): SettledThenable<T> {
  return {
    reason,
    status: 'rejected',
    then(_onFulfilled, onRejected) {
      onRejected?.(reason);
    },
  };
}

function missingDataError(
  execution: ServerQueryExecution,
  fragmentName: string,
): Error {
  return (
    execution.error ??
    new Error(
      `readServerFragment: The server query \`${execution.operation.request.node.params.name}\` ` +
        `completed without the data of fragment \`${fragmentName}\`.`,
    )
  );
}

declare function readServerFragment<TFragmentType extends FragmentType, TData>(
  environment: IEnvironment,
  fragment: Fragment<TFragmentType, TData>,
  fragmentRef:
    HasSpread<TFragmentType> | ReadonlyArray<HasSpread<TFragmentType>>,
): ServerFragmentThenable<TData>;

function readServerFragment(
  callerEnvironment: IEnvironment,
  fragment: Fragment<FragmentType, unknown>,
  fragmentRef: HasSpread<FragmentType> | ReadonlyArray<HasSpread<FragmentType>>,
): ServerFragmentThenable<unknown> {
  const fragmentNode = getFragment(fragment);
  const selector = getSelector(fragmentNode, fragmentRef);
  // As in `useFragment`, a plural reference without items reads `[]`.
  if (
    selector == null &&
    Array.isArray(fragmentRef) &&
    fragmentNode.metadata?.plural === true
  ) {
    return fulfilled([]);
  }
  invariant(
    selector != null,
    'readServerFragment: Expected a reference to fragment `%s`.',
    fragmentNode.name,
  );
  const selectors: ReadonlyArray<SingularReaderSelector> =
    selector.kind === 'PluralReaderSelector' ? selector.selectors : [selector];
  // Each item is read for the execution that delivered its reference.
  const executions = selectors.map(({owner}) => getServerQueryExecution(owner));
  // Read through the Environment of the request the reference came from: a
  // component module can hold another `createServerEnvironment` instance,
  // and so another Environment, of the same request (e.g. after a hot
  // reload re-evaluated the module that created it).
  const environment =
    executions.find(Boolean)?.environment ?? callerEnvironment;

  // Data of a server query's fragment references keeps handing off client
  // fragment references nested in it. A plural item is read at its record,
  // and each repeat of a record in the list at its own site, so siblings
  // never share a key.
  const repeats: Map<string, number> = new Map();
  const sites = selectors.map(({dataID}) => {
    if (selector.kind !== 'PluralReaderSelector') {
      return fragmentNode.name;
    }
    const repeat = repeats.get(dataID) ?? 0;
    repeats.set(dataID, repeat + 1);
    return `${fragmentNode.name}.${JSON.stringify(repeat === 0 ? dataID : [dataID, repeat])}`;
  });
  const handOffItem = (data: unknown, ii: number) => {
    const execution = executions[ii];
    return execution != null ? execution.handOff(data, sites[ii]) : data;
  };
  const handOff = (data: unknown) =>
    selector.kind === 'PluralReaderSelector' && Array.isArray(data)
      ? data.map(handOffItem)
      : handOffItem(data, 0);
  // Null while an item's data can still arrive; throws once the request
  // that delivered a missing item's reference has ended without it.
  const read = () => {
    const snapshots = selectors.map(item => environment.lookup(item));
    if (snapshots.some(snapshot => snapshot.isMissingData)) {
      const ended = executions.find(
        (execution, ii) =>
          execution?.done === true && snapshots[ii].isMissingData,
      );
      if (ended != null) {
        throw missingDataError(ended, fragmentNode.name);
      }
      return null;
    }
    snapshots.forEach(snapshot =>
      handlePotentialSnapshotErrors(environment, snapshot.fieldErrors),
    );
    const data: unknown =
      selector.kind === 'PluralReaderSelector'
        ? snapshots.map(snapshot => snapshot.data)
        : snapshots[0].data;
    return {data: handOff(data)};
  };
  try {
    const result = read();
    if (result != null) {
      return fulfilled(result.data);
    }
  } catch (error: unknown) {
    return rejected(error);
  }

  return new Promise((resolve, reject) => {
    let done = false;
    let subscription = null;
    const finish = (settle: () => void) => {
      if (!done) {
        done = true;
        subscription?.unsubscribe();
        settle();
      }
    };
    subscription = observeFragment(
      environment,
      fragment,
      fragmentRef,
    ).subscribe({
      error: error => finish(() => reject(error)),
      next: state => {
        if (state.state === 'ok') {
          let value;
          try {
            value = handOff(state.value);
          } catch (handOffError: unknown) {
            finish(() => reject(handOffError));
            return;
          }
          finish(() => resolve(value));
        } else if (state.state === 'error') {
          const error = state.error;
          finish(() => reject(error));
        }
      },
    });
    if (done) {
      subscription.unsubscribe();
    }
    // A request that ended without the data, or failed, will not deliver it.
    new Set(executions).forEach(execution => {
      void execution?.settled.then(() => {
        if (done) {
          return;
        }
        try {
          const result = read();
          if (result != null) {
            finish(() => resolve(result.data));
          }
        } catch (readError: unknown) {
          finish(() => reject(readError));
        }
      });
    });
  });
}

/**
 * Reads a fragment in a server component, like `useFragment` in a client
 * component. When the data is in the Store it returns it synchronously, so
 * the component does not suspend; otherwise it suspends until the data
 * arrives (e.g. a `@defer` payload), and throws if it cannot.
 */
hook useServerFragment<TFragmentType extends FragmentType, TData>(
  environment: IEnvironment,
  fragment: Fragment<TFragmentType, TData>,
  fragmentRef:
    HasSpread<TFragmentType> | ReadonlyArray<HasSpread<TFragmentType>>,
): TData {
  const fragmentNode = getFragment(fragment);
  invariant(
    fragmentNode.metadata?.serverFragment === true,
    'useServerFragment: Expected `%s` to be a `@server` fragment. Read a ' +
      'client fragment with `useFragment` in a client component.',
    fragmentNode.name,
  );
  // $FlowFixMe[incompatible-type]
  return use(readServerFragment(environment, fragment, fragmentRef));
}

module.exports = {readServerFragment, useServerFragment};
