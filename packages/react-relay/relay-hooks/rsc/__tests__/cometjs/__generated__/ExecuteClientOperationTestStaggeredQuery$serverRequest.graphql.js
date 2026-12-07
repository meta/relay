/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<d6af7ce07dcaa60114d6aed854ac765c>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
export type ExecuteClientOperationTestStaggeredQuery$variables = {};
export type ExecuteClientOperationTestStaggeredQuery$data = {
  readonly me: ?{
    readonly friends: ?{
      readonly edges: ?ReadonlyArray<?{
        readonly node: ?{
          readonly name: ?string,
          readonly staggered: ?string,
        },
      }>,
    },
  },
};
export type ExecuteClientOperationTestStaggeredQuery = {
  response: ExecuteClientOperationTestStaggeredQuery$data,
  variables: ExecuteClientOperationTestStaggeredQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 1000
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
  "name": "__id",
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
    "name": "ExecuteClientOperationTestStaggeredQuery",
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
                      {
                        "alias": "staggered",
                        "args": null,
                        "kind": "ScalarField",
                        "name": "serverValue$a36888e1056e9365",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  (v2/*:: as any*/)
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
    "name": "ExecuteClientOperationTestStaggeredQuery",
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
                      {
                        "args": null,
                        "fragment": require('./ExecuteClientOperationTestStaggered$normalization.graphql'),
                        "kind": "FragmentSpread",
                        "skipCopy": true,
                        "rscIdentityArgs": null,
                        "rscRenderID": "rsc-render:v2:35:ExecuteClientOperationTestStaggered:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:21:clientRootedStaggered"
                      },
                      {
                        "kind": "ClientExtension",
                        "selections": [
                          (v2/*:: as any*/),
                          {
                            "alias": null,
                            "args": null,
                            "filters": null,
                            "copyField": "serverValue$a36888e1056e9365",
                            "handle": "rsc",
                            "key": "a36888e1056e9365",
                            "kind": "ScalarHandle",
                            "name": "__id",
                            "handleArgs": [
                              {
                                "kind": "Literal",
                                "name": "__definitionID",
                                "value": "a36888e1056e9365"
                              },
                              {
                                "kind": "Literal",
                                "name": "__responseKey",
                                "value": "staggered"
                              }
                            ]
                          }
                        ]
                      },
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
    "cacheID": "3325d83a81e3113d89b203091d446edd",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestStaggeredQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestStaggeredQuery {\n  me {\n    friends(first: 1000) {\n      edges {\n        node {\n          name\n          ...ExecuteClientOperationTestStaggered\n          id\n        }\n      }\n    }\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestStaggered on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "a36888e1056e9365",
        "normalizationFragment": require('./ExecuteClientOperationTestStaggered$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestStaggered.graphql'),
        "resolverExportName": "clientRootedStaggered",
        "resolverModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "03ada8a69a741cf9fe40589c68edb57a";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestStaggeredQuery$variables,
  ExecuteClientOperationTestStaggeredQuery$data,
>*/);
