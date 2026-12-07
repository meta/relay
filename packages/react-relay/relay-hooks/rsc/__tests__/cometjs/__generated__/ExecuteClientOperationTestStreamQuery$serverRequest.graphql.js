/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<06f888693f064b389ebe251dba7e07e1>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
export type ExecuteClientOperationTestStreamQuery$variables = {};
export type ExecuteClientOperationTestStreamQuery$data = {
  readonly me: ?{
    readonly friends: ?{
      readonly edges: ?ReadonlyArray<?{
        readonly node: ?{
          readonly name: ?string,
          readonly value: ?string,
        },
      }>,
    },
  },
};
export type ExecuteClientOperationTestStreamQuery = {
  response: ExecuteClientOperationTestStreamQuery$data,
  variables: ExecuteClientOperationTestStreamQuery$variables,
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
    "name": "ExecuteClientOperationTestStreamQuery",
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
                            "alias": "value",
                            "args": null,
                            "kind": "ScalarField",
                            "name": "serverValue$b31d5f100a096cff",
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      },
                      (v2/*:: as any*/)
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
    "name": "ExecuteClientOperationTestStreamQuery",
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
                "label": "ExecuteClientOperationTestStreamQuery$stream$edges",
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
                            "fragment": require('./ExecuteClientOperationTestValue$normalization.graphql'),
                            "kind": "FragmentSpread",
                            "skipCopy": true,
                            "rscIdentityArgs": null,
                            "rscRenderID": "rsc-render:v2:31:ExecuteClientOperationTestValue:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:clientRootedValue"
                          },
                          {
                            "kind": "ClientExtension",
                            "selections": [
                              (v2/*:: as any*/),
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
                          },
                          (v3/*:: as any*/)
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
          (v3/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "be4f73bf3fc0c8586c9e325f5909eae9",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestStreamQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestStreamQuery {\n  me {\n    friends(first: 1000) {\n      edges @stream(label: \"ExecuteClientOperationTestStreamQuery$stream$edges\", initial_count: 1) {\n        node {\n          name\n          ...ExecuteClientOperationTestValue\n          id\n        }\n      }\n    }\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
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
  (node/*:: as any*/).hash = "dbe19201cf1ffc46e015914019b04203";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestStreamQuery$variables,
  ExecuteClientOperationTestStreamQuery$data,
>*/);
