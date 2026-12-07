/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<81e900607f185c799c52b8655ed2abbb>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayServerValuesTestStream_user$fragmentType } from "./RelayServerValuesTestStream_user.graphql";
export type RelayServerValuesTestStreamQuery$variables = {};
export type RelayServerValuesTestStreamQuery$data = {
  readonly me: ?{
    readonly client: {
      readonly $fragmentSpreads: RelayServerValuesTestStream_user$fragmentType,
    },
  },
};
export type RelayServerValuesTestStreamQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestStreamQuery$data,
  variables: RelayServerValuesTestStreamQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = {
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
    "name": "RelayServerValuesTestStreamQuery",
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
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "RelayServerValuesTestStream_user"
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "client"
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
    "name": "RelayServerValuesTestStreamQuery",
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
            "args": [
              {
                "kind": "Literal",
                "name": "first",
                "value": 1000
              }
            ],
            "concreteType": "FriendsConnection",
            "kind": "LinkedField",
            "name": "friends",
            "plural": false,
            "selections": [
              {
                "if": null,
                "kind": "Stream",
                "label": "RelayServerValuesTestStream_user$stream$edges",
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
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "name",
                            "storageKey": null
                          },
                          {
                            "args": null,
                            "fragment": require('./RelayServerValuesTestLength$normalization.graphql'),
                            "kind": "FragmentSpread",
                            "skipCopy": true,
                            "rscIdentityArgs": null,
                            "rscRenderID": "rsc-render:v2:27:RelayServerValuesTestLength:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:22:serverValuesTestLength"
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
                                "copyField": "serverValue$b399bccb74e0f37b",
                                "handle": "rsc",
                                "key": "b399bccb74e0f37b",
                                "kind": "ScalarHandle",
                                "name": "__id",
                                "handleArgs": [
                                  {
                                    "kind": "Literal",
                                    "name": "__definitionID",
                                    "value": "b399bccb74e0f37b"
                                  },
                                  {
                                    "kind": "Literal",
                                    "name": "__responseKey",
                                    "value": "serverValuesTestLength"
                                  }
                                ]
                              }
                            ]
                          },
                          (v0/*:: as any*/)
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
          (v0/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "fc3c57672c89dc2f843b41bf6d9a6183",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestStreamQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestStreamQuery {\n  me {\n    ...RelayServerValuesTestStream_user\n    id\n  }\n}\n\nfragment RelayServerValuesTestLength on User {\n  name\n}\n\nfragment RelayServerValuesTestStream_user on User {\n  friends(first: 1000) {\n    edges @stream(label: \"RelayServerValuesTestStream_user$stream$edges\", initial_count: 1) {\n      node {\n        name\n        ...RelayServerValuesTestLength\n        id\n      }\n    }\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayServerValuesTestStream_user$handoffNormalization.graphql'),
        "fragment": require('./RelayServerValuesTestStream_user.graphql')
      }
    ],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "b399bccb74e0f37b",
        "normalizationFragment": require('./RelayServerValuesTestLength$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestLength.graphql'),
        "resolverExportName": "serverValuesTestLength",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "Int"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "190c48a2d5ee44e9b9eca8083d1f9ecf";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestStreamQuery$variables,
  RelayServerValuesTestStreamQuery$data,
>*/);
