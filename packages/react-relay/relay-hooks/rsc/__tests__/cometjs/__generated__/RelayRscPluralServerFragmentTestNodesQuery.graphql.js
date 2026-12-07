/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<f35ed327b2b254cba9301be72d681a06>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayRscPluralServerFragmentTest_users$fragmentType } from "./RelayRscPluralServerFragmentTest_users.graphql";
export type RelayRscPluralServerFragmentTestNodesQuery$variables = {
  ids?: ?ReadonlyArray<string>,
  size?: ?ReadonlyArray<?number>,
};
export type RelayRscPluralServerFragmentTestNodesQuery$data = {
  readonly nodes: ?ReadonlyArray<?{
    readonly $serverFragment: true,
    readonly $fragmentSpreads: RelayRscPluralServerFragmentTest_users$fragmentType,
  }>,
};
export type RelayRscPluralServerFragmentTestNodesQuery = {
  readonly $serverOperation: true,
  response: RelayRscPluralServerFragmentTestNodesQuery$data,
  variables: RelayRscPluralServerFragmentTestNodesQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "size"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "ids",
    "variableName": "ids"
  }
],
v2 = [
  32
],
v3 = {
  "kind": "Literal",
  "name": "size",
  "value": (v2/*:: as any*/)
},
v4 = [
  (v3/*:: as any*/)
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": {
      "cellReaderNode": {
        "selections": [
          {
            "kind": "LinkedField",
            "name": "nodes",
            "args": (v1/*:: as any*/),
            "selections": []
          }
        ]
      }
    },
    "name": "RelayRscPluralServerFragmentTestNodesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RelayRscPluralServerFragmentTest_users"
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
    "name": "RelayRscPluralServerFragmentTestNodesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          {
            "kind": "InlineFragment",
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
                    "value": (v2/*:: as any*/)
                  }
                ],
                "fragment": require('./RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0$normalization.graphql'),
                "kind": "FragmentSpread",
                "skipCopy": true,
                "rscIdentityArgs": (v4/*:: as any*/),
                "rscRenderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestBadge_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesBadge"
              },
              {
                "kind": "ClientExtension",
                "selections": [
                  {
                    "alias": null,
                    "args": (v4/*:: as any*/),
                    "kind": "ScalarField",
                    "name": "__id",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": (v4/*:: as any*/),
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
                      (v3/*:: as any*/)
                    ]
                  }
                ]
              }
            ],
            "type": "User",
            "abstractKey": null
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
    "cacheID": "f66a1566313d43fe00b429769c995aa3",
    "id": null,
    "metadata": {},
    "name": "RelayRscPluralServerFragmentTestNodesQuery",
    "operationKind": "query",
    "text": "query RelayRscPluralServerFragmentTestNodesQuery(\n  $ids: [ID!]\n  $size: [Int]\n) {\n  nodes(ids: $ids) {\n    __typename\n    ...RelayRscPluralServerFragmentTest_users\n    id\n  }\n}\n\nfragment RelayRscPluralServerFragmentTestClient_user on User {\n  name\n}\n\nfragment RelayRscPluralServerFragmentTest_users on User {\n  name\n  profilePicture(size: $size) {\n    uri\n  }\n  ...RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0_8Anvp\n  ...RelayRscPluralServerFragmentTestClient_user\n}\n\nfragment RelayRscRootFragmentInstancesTestBadge_user_rsc3127a5b0_8Anvp on User {\n  profilePicture_rsc3127a5b0: profilePicture(size: [32]) {\n    uri\n  }\n}\n"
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
  (node/*:: as any*/).hash = "de6f98950b2740a0ed060b0191e2ea7e";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscPluralServerFragmentTestNodesQuery$variables,
  RelayRscPluralServerFragmentTestNodesQuery$data,
>*/);
