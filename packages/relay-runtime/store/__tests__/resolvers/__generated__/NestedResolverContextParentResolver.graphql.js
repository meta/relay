/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<033a90249f401cca55898ceb8539fe24>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
import {nested_context_leaf as queryNestedContextLeafResolverType} from "../NestedResolverContextLeafResolver.js";
import type { TestResolverContextType } from "../../../../mutations/__tests__/TestResolverContextType";
// Type assertion validating that `queryNestedContextLeafResolverType` resolver is correctly implemented.
// A type error here indicates that the type signature of the resolver module is incorrect.
(queryNestedContextLeafResolverType as (
  args: void,
  context: TestResolverContextType,
) => ?string);
declare export opaque type NestedResolverContextParentResolver$fragmentType: FragmentType;
export type NestedResolverContextParentResolver$data = {
  readonly nested_context_leaf: ?string,
  readonly $fragmentType: NestedResolverContextParentResolver$fragmentType,
};
export type NestedResolverContextParentResolver$key = {
  readonly $data?: NestedResolverContextParentResolver$data,
  readonly $fragmentSpreads: NestedResolverContextParentResolver$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "NestedResolverContextParentResolver",
  "selections": [
    {
      "kind": "ClientExtension",
      "selections": [
        {
          "alias": null,
          "args": null,
          "fragment": null,
          "kind": "RelayResolver",
          "name": "nested_context_leaf",
          "resolverModule": require('../NestedResolverContextLeafResolver').nested_context_leaf,
          "path": "nested_context_leaf"
        }
      ]
    }
  ],
  "type": "Query",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b6f0f16a8e44c32bcacb04b14480cdb3";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  NestedResolverContextParentResolver$fragmentType,
  NestedResolverContextParentResolver$data,
>*/);
