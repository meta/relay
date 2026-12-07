/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<afbc02014f8e6d254f825925746d1096>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestNodeDeferred_node$fragmentType } from "./ExecuteClientOperationTestNodeDeferred_node.graphql";
export type ExecuteClientOperationTestNodeDeferQuery$variables = {};
export type ExecuteClientOperationTestNodeDeferQuery$data = {
  readonly node: ?{
    readonly $fragmentSpreads: ExecuteClientOperationTestNodeDeferred_node$fragmentType,
  },
};
export type ExecuteClientOperationTestNodeDeferQuery = {
  response: ExecuteClientOperationTestNodeDeferQuery$data,
  variables: ExecuteClientOperationTestNodeDeferQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "4"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestNodeDeferQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "kind": "Defer",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ExecuteClientOperationTestNodeDeferred_node"
              }
            ]
          }
        ],
        "storageKey": "node(id:\"4\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ExecuteClientOperationTestNodeDeferQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          {
            "if": null,
            "kind": "Defer",
            "label": "ExecuteClientOperationTestNodeDeferQuery$defer$user",
            "selections": [
              {
                "kind": "TypeDiscriminator",
                "abstractKey": "__isNode"
              },
              {
                "kind": "InlineFragment",
                "selections": [
                  {
                    "alias": "value",
                    "args": null,
                    "kind": "ScalarField",
                    "name": "serverValue$b31d5f100a096cff",
                    "storageKey": null
                  }
                ],
                "type": "User",
                "abstractKey": null
              }
            ]
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "node(id:\"4\")"
      }
    ]
  },
  "params": {
    "cacheID": "2a7882ad96fa403be6e881a268a802c0",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestNodeDeferQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestNodeDeferQuery {\n  node(id: \"4\") {\n    __typename\n    ...ExecuteClientOperationTestNodeDeferred_node @defer(label: \"ExecuteClientOperationTestNodeDeferQuery$defer$user\")\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestNodeDeferred_node on Node {\n  __isNode: __typename\n  ... on User {\n    ...ExecuteClientOperationTestValue\n  }\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "2b254e9b1761f6c97ec3ef9a97e1e4c1";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestNodeDeferQuery$variables,
  ExecuteClientOperationTestNodeDeferQuery$data,
>*/);
