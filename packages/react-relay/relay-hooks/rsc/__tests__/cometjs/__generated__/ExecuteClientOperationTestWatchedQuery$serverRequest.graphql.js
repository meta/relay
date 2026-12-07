/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a731fef2a856f21b60f80eb73467ad84>>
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
var v0 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 1000
  }
],
v1 = {
  "kind": "Literal",
  "name": "greeting",
  "value": "watched"
},
v2 = [
  (v1/*:: as any*/)
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__id",
  "storageKey": null
},
v4 = [
  "greeting"
],
v5 = {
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
          {
            "alias": "async",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$840299c6a90e3b85",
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
                      {
                        "alias": "panel",
                        "args": (v2/*:: as any*/),
                        "kind": "ScalarField",
                        "name": "rsc$2c1064bdf310b1e7",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  (v3/*:: as any*/)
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
          {
            "args": null,
            "fragment": require('./ExecuteClientOperationTestAsync$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:31:ExecuteClientOperationTestAsync:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:clientRootedAsync"
          },
          {
            "kind": "ClientExtension",
            "selections": [
              (v3/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "filters": null,
                "copyField": "serverValue$840299c6a90e3b85",
                "handle": "rsc",
                "key": "840299c6a90e3b85",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "840299c6a90e3b85"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "async"
                  }
                ]
              }
            ]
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
                        "fragment": require('./ExecuteClientOperationTestPanel_user$normalization.graphql'),
                        "kind": "FragmentSpread",
                        "skipCopy": true,
                        "rscIdentityArgs": (v2/*:: as any*/),
                        "rscRenderID": "rsc-render:v2:36:ExecuteClientOperationTestPanel_user:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:ClientRootedPanel"
                      },
                      {
                        "kind": "ClientExtension",
                        "selections": [
                          {
                            "alias": null,
                            "args": (v2/*:: as any*/),
                            "kind": "ScalarField",
                            "name": "__id",
                            "storageKey": null
                          },
                          {
                            "alias": null,
                            "args": (v2/*:: as any*/),
                            "filters": (v4/*:: as any*/),
                            "copyField": "rsc$2c1064bdf310b1e7",
                            "handle": "rsc",
                            "key": "2c1064bdf310b1e7",
                            "kind": "ScalarHandle",
                            "name": "__id",
                            "handleArgs": [
                              {
                                "kind": "Literal",
                                "name": "__definitionID",
                                "value": "2c1064bdf310b1e7"
                              },
                              {
                                "kind": "Literal",
                                "name": "__responseKey",
                                "value": "panel"
                              },
                              (v1/*:: as any*/)
                            ]
                          }
                        ]
                      },
                      (v5/*:: as any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "friends(first:1000)"
          },
          (v5/*:: as any*/)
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
  },
  "serverHandoff": {
    "clientFragments": [],
    "rsc": [
      {
        "componentArgumentNames": (v4/*:: as any*/),
        "componentExportName": "ClientRootedPanel",
        "componentModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "definitionID": "2c1064bdf310b1e7",
        "fragmentPropName": "user",
        "normalizationFragment": require('./ExecuteClientOperationTestPanel_user$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestPanel_user.graphql'),
        "renderID": "rsc-render:v2:36:ExecuteClientOperationTestPanel_user:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:ClientRootedPanel"
      }
    ],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "840299c6a90e3b85",
        "normalizationFragment": require('./ExecuteClientOperationTestAsync$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestAsync.graphql'),
        "resolverExportName": "clientRootedAsync",
        "resolverModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "valueType": "String"
      }
    ]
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
