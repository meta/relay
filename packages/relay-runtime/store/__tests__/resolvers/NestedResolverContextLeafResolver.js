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

/**
 * @relayField Query.nested_context_leaf: String
 */
function nested_context_leaf(
  _: void,
  context: {readonly greeting: {readonly myHello: string, ...}, ...},
): string {
  return context.greeting.myHello;
}

module.exports = {
  nested_context_leaf,
};
