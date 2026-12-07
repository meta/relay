/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<4bc7f33ddf4baf2b59736fe28fc8f4c3>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestDeferred_user$fragmentType } from "./ExecuteClientOperationTestDeferred_user.graphql";
export type ExecuteClientOperationTestDeferQuery$variables = {};
export type ExecuteClientOperationTestDeferQuery$data = {
  readonly me: ?{
    readonly name: ?string,
    readonly $fragmentSpreads: ExecuteClientOperationTestDeferred_user$fragmentType,
  },
};
export type ExecuteClientOperationTestDeferQuery = {
  response: ExecuteClientOperationTestDeferQuery$data,
  variables: ExecuteClientOperationTestDeferQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestDeferQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          {
            "kind": "Defer",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ExecuteClientOperationTestDeferred_user"
              }
            ]
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ExecuteClientOperationTestDeferQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          {
            "if": null,
            "kind": "Defer",
            "label": "ExecuteClientOperationTestDeferQuery$defer$deferred",
            "selections": [
              {
                "alias": "value",
                "args": null,
                "kind": "ScalarField",
                "name": "serverValue$b31d5f100a096cff",
                "storageKey": null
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "feb6831ed0600c0d53dddf70a0e77652",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestDeferQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestDeferQuery {\n  me {\n    name\n    ...ExecuteClientOperationTestDeferred_user @defer(label: \"ExecuteClientOperationTestDeferQuery$defer$deferred\")\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestDeferred_user on User {\n  ...ExecuteClientOperationTestValue\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "cfb581145493d09155b3c657155ce3b6";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestDeferQuery$variables,
  ExecuteClientOperationTestDeferQuery$data,
>*/);
