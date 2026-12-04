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

import type {NestedResolverContextParentResolver$key} from './__generated__/NestedResolverContextParentResolver.graphql';

const {graphql} = require('relay-runtime');
const {readFragment} = require('relay-runtime/store/ResolverFragments');

/**
 * @relayField Query.nested_context_parent: String
 * @rootFragment NestedResolverContextParentResolver
 */
function nested_context_parent(
  rootKey: NestedResolverContextParentResolver$key,
): string | null | void {
  const data = readFragment(
    graphql`
      fragment NestedResolverContextParentResolver on Query {
        nested_context_leaf
      }
    `,
    rootKey,
  );
  return data.nested_context_leaf;
}

module.exports = {
  nested_context_parent,
};
