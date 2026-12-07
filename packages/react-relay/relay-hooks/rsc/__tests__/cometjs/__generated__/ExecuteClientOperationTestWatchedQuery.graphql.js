/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c565efcc2decc55387adfc5ca0a16380>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { Node } from "react";
export type ExecuteClientOperationTestWatchedQuery$variables = {};
export type ExecuteClientOperationTestWatchedQuery$data = {
  readonly me: ?{
    readonly async: ?string,
    readonly friends: ?{
      readonly edges: ?ReadonlyArray<?{
        readonly node: ?{
          readonly panel: Node,
        },
      }>,
    },
  },
};
export type ExecuteClientOperationTestWatchedQuery = {
  response: ExecuteClientOperationTestWatchedQuery$data,
  variables: ExecuteClientOperationTestWatchedQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "alias": "async",
  "args": null,
  "kind": "ScalarField",
  "name": "serverValue$840299c6a90e3b85",
  "storageKey": null
},
v1 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 1000
  }
],
v2 = {
  "alias": "panel",
  "args": [
    {
      "kind": "Literal",
      "name": "greeting",
      "value": "watched"
    }
  ],
  "kind": "ScalarField",
  "name": "rsc$2c1064bdf310b1e7",
  "storageKey": null
},
v3 = {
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
    "name": "ExecuteClientOperationTestWatchedQuery",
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
            "alias": null,
            "args": (v1/*:: as any*/),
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
                      (v2/*:: as any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "__id",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "friends(first:1000)"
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
    "name": "ExecuteClientOperationTestWatchedQuery",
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
            "alias": null,
            "args": (v1/*:: as any*/),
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
                      (v2/*:: as any*/),
                      (v3/*:: as any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "friends(first:1000)"
          },
          (v3/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "9ab43ca62265d29d5f96e8165178380c",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestWatchedQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestWatchedQuery {\n  me {\n    ...ExecuteClientOperationTestAsync\n    friends(first: 1000) {\n      edges {\n        node {\n          ...ExecuteClientOperationTestPanel_user\n          id\n        }\n      }\n    }\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestAsync on User {\n  name\n}\n\nfragment ExecuteClientOperationTestPanel_user on User {\n  name\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "9f906dee980c457fe6bb90b543eda536";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestWatchedQuery$variables,
  ExecuteClientOperationTestWatchedQuery$data,
>*/);
