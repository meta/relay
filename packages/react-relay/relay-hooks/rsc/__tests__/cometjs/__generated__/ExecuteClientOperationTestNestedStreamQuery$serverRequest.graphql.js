/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<e9d50f4a934e0d100879a6024daced95>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestStreamedInner_user$fragmentType } from "./ExecuteClientOperationTestStreamedInner_user.graphql";
export type ExecuteClientOperationTestNestedStreamQuery$variables = {};
export type ExecuteClientOperationTestNestedStreamQuery$data = {
  readonly me: ?{
    readonly friends: ?{
      readonly edges: ?ReadonlyArray<?{
        readonly node: ?{
          readonly name: ?string,
          readonly $fragmentSpreads: ExecuteClientOperationTestStreamedInner_user$fragmentType,
        },
      }>,
    },
  },
};
export type ExecuteClientOperationTestNestedStreamQuery = {
  response: ExecuteClientOperationTestNestedStreamQuery$data,
  variables: ExecuteClientOperationTestNestedStreamQuery$variables,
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
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestNestedStreamQuery",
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
                "kind": "Stream",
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
                            "kind": "Defer",
                            "selections": [
                              {
                                "args": null,
                                "kind": "FragmentSpread",
                                "name": "ExecuteClientOperationTestStreamedInner_user"
                              }
                            ]
                          }
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ]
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
    "name": "ExecuteClientOperationTestNestedStreamQuery",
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
                "if": null,
                "kind": "Stream",
                "label": "ExecuteClientOperationTestNestedStreamQuery$stream$items",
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
                            "if": null,
                            "kind": "Defer",
                            "label": "ExecuteClientOperationTestNestedStreamQuery$defer$inner",
                            "selections": [
                              {
                                "args": null,
                                "fragment": require('./ExecuteClientOperationTestValue$normalization.graphql'),
                                "kind": "FragmentSpread",
                                "skipCopy": true,
                                "rscIdentityArgs": null,
                                "rscRenderID": "rsc-render:v2:31:ExecuteClientOperationTestValue:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:clientRootedValue"
                              },
                              {
                                "kind": "ClientExtension",
                                "selections": [
                                  {
                                    "alias": null,
                                    "args": null,
                                    "kind": "ScalarField",
                                    "name": "__id",
                                    "storageKey": null
                                  },
                                  {
                                    "alias": null,
                                    "args": null,
                                    "filters": null,
                                    "copyField": "serverValue$b31d5f100a096cff",
                                    "handle": "rsc",
                                    "key": "b31d5f100a096cff",
                                    "kind": "ScalarHandle",
                                    "name": "__id",
                                    "handleArgs": [
                                      {
                                        "kind": "Literal",
                                        "name": "__definitionID",
                                        "value": "b31d5f100a096cff"
                                      },
                                      {
                                        "kind": "Literal",
                                        "name": "__responseKey",
                                        "value": "value"
                                      }
                                    ]
                                  }
                                ]
                              }
                            ]
                          },
                          (v2/*:: as any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ]
              }
            ],
            "storageKey": "friends(first:1000)"
          },
          (v2/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "47c6779995d69b72d60c1b79d1d05e34",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestNestedStreamQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestNestedStreamQuery {\n  me {\n    friends(first: 1000) {\n      edges @stream(label: \"ExecuteClientOperationTestNestedStreamQuery$stream$items\", initial_count: 0) {\n        node {\n          name\n          ...ExecuteClientOperationTestStreamedInner_user @defer(label: \"ExecuteClientOperationTestNestedStreamQuery$defer$inner\")\n          id\n        }\n      }\n    }\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestStreamedInner_user on User {\n  ...ExecuteClientOperationTestValue\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "b31d5f100a096cff",
        "normalizationFragment": require('./ExecuteClientOperationTestValue$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestValue.graphql'),
        "resolverExportName": "clientRootedValue",
        "resolverModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "3963a7c620c0fecf8b31078f2e11a3fe";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestNestedStreamQuery$variables,
  ExecuteClientOperationTestNestedStreamQuery$data,
>*/);
