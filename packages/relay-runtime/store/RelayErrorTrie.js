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
  PayloadError,
  PayloadExtensions,
} from '../network/RelayNetworkTypes';

// $FlowFixMe[recursive-definition]
const SELF: Self = Symbol('$SELF');

// $FlowFixMe[recursive-definition]
export opaque type Self = typeof SELF;

export type TRelayFieldErrorForDisplay = Readonly<{
  path?: ReadonlyArray<string | number>,
  severity?: 'CRITICAL' | 'ERROR' | 'WARNING',
}>;

// We display a subset of the TRelayFieldError to the user. Removing the message by default.
export type TRelayFieldError = Readonly<{
  ...TRelayFieldErrorForDisplay,
  message: string,
  extensions?: PayloadExtensions,
}>;

/**
 * This is a highly-specialized data structure that is designed
 * to store the field errors of a GraphQL response in such a way
 * that they can be performantly retrieved during normalization.
 *
 * In particular, the trie can be constructed in O(N) time, where
 * N is the number of errors, so long as the depth of the GraphQL
 * response data, and therefore the expected length of any error
 * paths, is relatively small and constant.
 *
 * As we recursively traverse the data in the GraphQL response
 * during normalization, we can get the sub trie for any field
 * in O(1) time.
 */
export opaque type RelayErrorTrie = Map<
  string | number | Self,
  RelayErrorTrie | Array<Omit<TRelayFieldError, 'path'>>,
>;

function buildErrorTrie(
  errors: ?ReadonlyArray<PayloadError>,
): RelayErrorTrie | null {
  if (errors == null) {
    return null;
  }

  const trie: NonNullable<RelayErrorTrie> = new Map();
  // eslint-disable-next-line no-unused-vars
  ERRORS: for (const {path, locations: _, ...error} of errors) {
    if (path == null) {
      continue;
    }
    const {length} = path;
    if (length === 0) {
      continue;
    }
    const lastIndex = length - 1;
    let currentTrie = trie;
    for (let index = 0; index < lastIndex; index++) {
      const key = path[index];
      const existingValue = currentTrie.get(key);
      if (existingValue instanceof Map) {
        currentTrie = existingValue;
        continue;
      }
      const newValue: RelayErrorTrie = new Map();
      if (Array.isArray(existingValue)) {
        newValue.set(SELF, existingValue);
      }
      currentTrie.set(key, newValue);
      currentTrie = newValue;
    }
    let lastKey: string | number | symbol = path[lastIndex];
    let container = currentTrie.get(lastKey);
    if (container instanceof Map) {
      currentTrie = container;
      container = currentTrie.get(lastKey);
      lastKey = SELF;
    }
    if (Array.isArray(container)) {
      container.push(error);
    } else {
      currentTrie.set(lastKey, [error]);
    }
  }
  return trie;
}

function getErrorsByKey(
  trie: RelayErrorTrie,
  key: string | number,
): ReadonlyArray<TRelayFieldError> | null {
  const value = trie.get(key);
  if (value == null) {
    return null;
  }
  if (Array.isArray(value)) {
    return value;
  }
  const errors: Array<TRelayFieldError> = [];
  recursivelyCopyErrorsIntoArray(value, errors);
  return errors;
}

function recursivelyCopyErrorsIntoArray(
  trieOrSet: RelayErrorTrie,
  errors: Array<TRelayFieldError>,
): void {
  for (const [childKey, value] of trieOrSet) {
    const oldLength = errors.length;
    if (Array.isArray(value)) {
      errors.push(...value);
    } else {
      recursivelyCopyErrorsIntoArray(value, errors);
    }
    if (childKey === SELF) {
      continue;
    }
    const newLength = errors.length;
    for (let index = oldLength; index < newLength; index++) {
      const error = errors[index];
      errors[index] = {
        ...error,
        path: error.path == null ? [childKey] : [childKey, ...error.path],
      };
    }
  }
}

function getNestedErrorTrieByKey(
  trie: RelayErrorTrie,
  key: string | number,
): RelayErrorTrie | null {
  const value = trie.get(key);
  if (value instanceof Map) {
    return value;
  }
  return null;
}

module.exports = {
  SELF,
  buildErrorTrie,
  getErrorsByKey,
  getNestedErrorTrieByKey,
} as {
  SELF: typeof SELF,
  buildErrorTrie: typeof buildErrorTrie,
  getNestedErrorTrieByKey: typeof getNestedErrorTrieByKey,
  getErrorsByKey: typeof getErrorsByKey,
};
