/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<9dbdf36f993d64654b24555c6706d3d9>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ClientRequest, ClientQuery } from 'relay-runtime';
import type { NestedResolverContextParentResolver$key } from "./NestedResolverContextParentResolver.graphql";
import {nested_context_parent as queryNestedContextParentResolverType} from "../NestedResolverContextParentResolver.js";
import type { TestResolverContextType } from "../../../../mutations/__tests__/TestResolverContextType";
// Type assertion validating that `queryNestedContextParentResolverType` resolver is correctly implemented.
// A type error here indicates that the type signature of the resolver module is incorrect.
(queryNestedContextParentResolverType as (
  rootKey: NestedResolverContextParentResolver$key,
  args: void,
  context: TestResolverContextType,
) => ?string);
export type NestedResolverContextTestQuery$variables = {};
export type NestedResolverContextTestQuery$data = {
  readonly nested_context_parent: ?string,
};
export type NestedResolverContextTestQuery = {
  response: NestedResolverContextTestQuery$data,
  variables: NestedResolverContextTestQuery$variables,
};
*/

var node/*: ClientRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "NestedResolverContextTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "fragment": {
          "args": null,
          "kind": "FragmentSpread",
          "name": "NestedResolverContextParentResolver"
        },
        "kind": "RelayResolver",
        "name": "nested_context_parent",
        "resolverModule": require('../NestedResolverContextParentResolver').nested_context_parent,
        "path": "nested_context_parent"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "NestedResolverContextTestQuery",
    "selections": [
      {
        "name": "nested_context_parent",
        "args": null,
        "fragment": {
          "kind": "InlineFragment",
          "selections": [
            {
              "kind": "ClientExtension",
              "selections": [
                {
                  "name": "nested_context_leaf",
                  "args": null,
                  "fragment": null,
                  "kind": "RelayResolver",
                  "storageKey": null,
                  "isOutputType": true
                }
              ]
            }
          ],
          "type": "Query",
          "abstractKey": null
        },
        "kind": "RelayResolver",
        "storageKey": null,
        "isOutputType": true
      }
    ]
  },
  "params": {
    "cacheID": "899193671c452b6406c0d963ba3d4869",
    "id": null,
    "metadata": {},
    "name": "NestedResolverContextTestQuery",
    "operationKind": "query",
    "text": null
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "43202d321db4fdeb7c3d41e6092a7c81";
}

module.exports = ((node/*:: as any*/)/*:: as ClientQuery<
  NestedResolverContextTestQuery$variables,
  NestedResolverContextTestQuery$data,
>*/);
