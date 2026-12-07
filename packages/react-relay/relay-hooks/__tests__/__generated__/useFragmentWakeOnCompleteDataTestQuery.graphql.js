/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5d07f2bc20ec46d0e15a7350ae842a1f>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { useFragmentWakeOnCompleteDataTest_user$fragmentType } from "./useFragmentWakeOnCompleteDataTest_user.graphql";
import type { useFragmentWakeOnCompleteDataTest_users$fragmentType } from "./useFragmentWakeOnCompleteDataTest_users.graphql";
export type useFragmentWakeOnCompleteDataTestQuery$variables = {};
export type useFragmentWakeOnCompleteDataTestQuery$data = {
  readonly me: ?{
    readonly friends: ?{
      readonly edges: ?ReadonlyArray<?{
        readonly node: ?{
          readonly $fragmentSpreads: useFragmentWakeOnCompleteDataTest_users$fragmentType,
        },
      }>,
    },
    readonly $fragmentSpreads: useFragmentWakeOnCompleteDataTest_user$fragmentType,
  },
};
export type useFragmentWakeOnCompleteDataTestQuery = {
  response: useFragmentWakeOnCompleteDataTestQuery$data,
  variables: useFragmentWakeOnCompleteDataTestQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 2
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useFragmentWakeOnCompleteDataTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "useFragmentWakeOnCompleteDataTest_user"
          },
          {
            "alias": null,
            "args": (v0/*:: as any*/),
            "concreteType": "FriendsConnection",
            "kind": "LinkedField",
            "name": "friends",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "FriendsEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      {
                        "args": null,
                        "kind": "FragmentSpread",
                        "name": "useFragmentWakeOnCompleteDataTest_users"
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "friends(first:2)"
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
    "name": "useFragmentWakeOnCompleteDataTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v1/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "username",
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v0/*:: as any*/),
            "concreteType": "FriendsConnection",
            "kind": "LinkedField",
            "name": "friends",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "FriendsEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "User",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v1/*:: as any*/),
                      (v2/*:: as any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "friends(first:2)"
          },
          (v2/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "7adb304181605888a271df90f0fcfec7",
    "id": null,
    "metadata": {},
    "name": "useFragmentWakeOnCompleteDataTestQuery",
    "operationKind": "query",
    "text": "query useFragmentWakeOnCompleteDataTestQuery {\n  me {\n    ...useFragmentWakeOnCompleteDataTest_user\n    friends(first: 2) {\n      edges {\n        node {\n          ...useFragmentWakeOnCompleteDataTest_users\n          id\n        }\n      }\n    }\n    id\n  }\n}\n\nfragment useFragmentWakeOnCompleteDataTest_user on User {\n  name\n  username\n}\n\nfragment useFragmentWakeOnCompleteDataTest_users on User {\n  name\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "3dcd153a683b19d8beb6cfbc7724be9b";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  useFragmentWakeOnCompleteDataTestQuery$variables,
  useFragmentWakeOnCompleteDataTestQuery$data,
>*/);
