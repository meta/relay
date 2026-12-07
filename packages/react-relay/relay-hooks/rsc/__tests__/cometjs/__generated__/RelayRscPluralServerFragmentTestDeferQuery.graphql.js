/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5fb8d0415d508409be5946c9ae1cafeb>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayRscPluralServerFragmentTest_users$fragmentType } from "./RelayRscPluralServerFragmentTest_users.graphql";
export type RelayRscPluralServerFragmentTestDeferQuery$variables = {
  size?: ?ReadonlyArray<?number>,
};
export type RelayRscPluralServerFragmentTestDeferQuery$data = {
  readonly me: ?{
    readonly neighbors: ?ReadonlyArray<{
      readonly $serverFragment: true,
      readonly $fragmentSpreads: RelayRscPluralServerFragmentTest_users$fragmentType,
    }>,
  },
};
export type RelayRscPluralServerFragmentTestDeferQuery = {
  readonly $serverOperation: true,
  response: RelayRscPluralServerFragmentTestDeferQuery$data,
  variables: RelayRscPluralServerFragmentTestDeferQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "size"
  }
],
v1 = [
  32
],
v2 = {
  "kind": "Literal",
  "name": "size",
  "value": (v1/*:: as any*/)
},
v3 = [
  (v2/*:: as any*/)
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": {
      "cellReaderNode": {
        "selections": [
          {
            "kind": "LinkedField",
            "name": "me",
            "selections": [
              {
                "kind": "LinkedField",
                "name": "neighbors",
                "selections": []
              }
            ]
          }
        ]
      }
    },
    "name": "RelayRscPluralServerFragmentTestDeferQuery",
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
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "neighbors",
            "plural": true,
            "selections": [
              {
                "kind": "Defer",
                "selections": [
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "RelayRscPluralServerFragmentTest_users"
                  }
                ]
              }
            ],
            "storageKey": null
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
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "RelayRscPluralServerFragmentTestDeferQuery",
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
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "neighbors",
            "plural": true,
            "selections": [
              {
                "if": null,
                "kind": "Defer",
                "label": "RelayRscPluralServerFragmentTestDeferQuery$defer$neighbors",
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "name",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": [
                      {
                        "kind": "Variable",
                        "name": "size",
                        "variableName": "size"
                      }
                    ],
                    "concreteType": "Image",
                    "kind": "LinkedField",
                    "name": "profilePicture",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "uri",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  },
                  {
                    "args": [
                      {
                        "kind": "Literal",
                        "name": "RelayRscRootFragmentInstancesTestBadge_user$size",
                        "value": (v1/*:: as any*/)
                      }
                    ],
                    "fragment": require('./RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0$normalization.graphql'),
                    "kind": "FragmentSpread",
                    "skipCopy": true,
                    "rscIdentityArgs": (v3/*:: as any*/),
                    "rscRenderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestBadge_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesBadge"
                  },
                  {
                    "kind": "ClientExtension",
                    "selections": [
                      {
                        "alias": null,
                        "args": (v3/*:: as any*/),
                        "kind": "ScalarField",
                        "name": "__id",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": (v3/*:: as any*/),
                        "filters": [
                          "size"
                        ],
                        "copyField": "rsc$e55a279afae1d8bd",
                        "handle": "rsc",
                        "key": "e55a279afae1d8bd",
                        "kind": "ScalarHandle",
                        "name": "__id",
                        "handleArgs": [
                          {
                            "kind": "Literal",
                            "name": "__definitionID",
                            "value": "e55a279afae1d8bd"
                          },
                          {
                            "kind": "Literal",
                            "name": "__responseKey",
                            "value": "rootFragmentInstancesBadge"
                          },
                          (v2/*:: as any*/)
                        ]
                      }
                    ]
                  }
                ]
              },
              (v4/*:: as any*/)
            ],
            "storageKey": null
          },
          (v4/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "13ec58ce63c769631216154e7b14d27a",
    "id": null,
    "metadata": {},
    "name": "RelayRscPluralServerFragmentTestDeferQuery",
    "operationKind": "query",
    "text": "query RelayRscPluralServerFragmentTestDeferQuery(\n  $size: [Int]\n) {\n  me {\n    neighbors {\n      ...RelayRscPluralServerFragmentTest_users @defer(label: \"RelayRscPluralServerFragmentTestDeferQuery$defer$neighbors\")\n      id\n    }\n    id\n  }\n}\n\nfragment RelayRscPluralServerFragmentTestClient_user on User {\n  name\n}\n\nfragment RelayRscPluralServerFragmentTest_users on User {\n  name\n  profilePicture(size: $size) {\n    uri\n  }\n  ...RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0_8Anvp\n  ...RelayRscPluralServerFragmentTestClient_user\n}\n\nfragment RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0_8Anvp on User {\n  profilePicture_rsc3127a5b0: profilePicture(size: [32]) {\n    uri\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscPluralServerFragmentTestClient_user$normalization.graphql'),
        "fragment": require('./RelayRscPluralServerFragmentTestClient_user.graphql')
      }
    ],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootFragmentInstancesBadge",
        "componentModuleProvider": () => require('../RelayRscRootFragmentInstancesTestResolvers'),
        "definitionID": "e55a279afae1d8bd",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0$normalization.graphql'),
        "readerFragment": require('./RelayRscRootFragmentInstancesTestBadge_user.graphql'),
        "renderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestBadge_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesBadge"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "255459816ffa36e792089bbdd280f5ce";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscPluralServerFragmentTestDeferQuery$variables,
  RelayRscPluralServerFragmentTestDeferQuery$data,
>*/);
