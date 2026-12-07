/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<160f1a688fe97d09baf5bf409d4f139d>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayRscSharedFieldValueTestFirst_user$fragmentType } from "./RelayRscSharedFieldValueTestFirst_user.graphql";
import type { RelayRscSharedFieldValueTestSecond_user$fragmentType } from "./RelayRscSharedFieldValueTestSecond_user.graphql";
export type RelayRscSharedFieldValueTestQuery$variables = {};
export type RelayRscSharedFieldValueTestQuery$data = {
  readonly me: ?{
    readonly first: {
      readonly $fragmentSpreads: RelayRscSharedFieldValueTestFirst_user$fragmentType,
    },
    readonly second: {
      readonly $fragmentSpreads: RelayRscSharedFieldValueTestSecond_user$fragmentType,
    },
  },
};
export type RelayRscSharedFieldValueTestQuery = {
  readonly $serverOperation: true,
  response: RelayRscSharedFieldValueTestQuery$data,
  variables: RelayRscSharedFieldValueTestQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  32
],
v1 = {
  "kind": "Literal",
  "name": "size",
  "value": (v0/*:: as any*/)
},
v2 = [
  (v1/*:: as any*/)
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": {
      "cellReaderNode": {
        "selections": [
          {
            "kind": "LinkedField",
            "name": "me",
            "selections": []
          }
        ]
      }
    },
    "name": "RelayRscSharedFieldValueTestQuery",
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
                  "name": "RelayRscSharedFieldValueTestFirst_user"
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "first"
          },
          {
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "RelayRscSharedFieldValueTestSecond_user"
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "second"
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
    "name": "RelayRscSharedFieldValueTestQuery",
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
            "args": [
              {
                "kind": "Literal",
                "name": "RelayRscRootFragmentInstancesTestBadge_user$size",
                "value": (v0/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v2/*:: as any*/),
            "rscRenderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestBadge_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesBadge"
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
                  (v1/*:: as any*/)
                ]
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
    "cacheID": "421176e231753892f7686b16c37c1387",
    "id": null,
    "metadata": {},
    "name": "RelayRscSharedFieldValueTestQuery",
    "operationKind": "query",
    "text": "query RelayRscSharedFieldValueTestQuery {\n  me {\n    ...RelayRscSharedFieldValueTestFirst_user\n    ...RelayRscSharedFieldValueTestSecond_user\n    id\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0_8Anvp on User {\n  profilePicture_rsc3127a5b0: profilePicture(size: [32]) {\n    uri\n  }\n}\n\nfragment RelayRscSharedFieldValueTestFirst_user on User {\n  ...RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0_8Anvp\n}\n\nfragment RelayRscSharedFieldValueTestSecond_user on User {\n  ...RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0_8Anvp\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscSharedFieldValueTestFirst_user$handoffNormalization.graphql'),
        "fragment": require('./RelayRscSharedFieldValueTestFirst_user.graphql')
      },
      {
        "normalization": require('./RelayRscSharedFieldValueTestSecond_user$handoffNormalization.graphql'),
        "fragment": require('./RelayRscSharedFieldValueTestSecond_user.graphql')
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
  (node/*:: as any*/).hash = "a3e8a8eb85c28744ac3e3bf9c1dc25d9";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscSharedFieldValueTestQuery$variables,
  RelayRscSharedFieldValueTestQuery$data,
>*/);
