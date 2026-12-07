/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<db6b1fcb4815948d3ffe6ad58c98e1be>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootVariablesTestArgumentQuery$variables = {
  scale?: ?ReadonlyArray<?number>,
};
export type RelayRscRootVariablesTestArgumentQuery$data = {
  readonly me: ?{
    readonly panel: Node,
  },
};
export type RelayRscRootVariablesTestArgumentQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootVariablesTestArgumentQuery$data,
  variables: RelayRscRootVariablesTestArgumentQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "scale"
  }
],
v1 = [
  2
],
v2 = {
  "kind": "Literal",
  "name": "scale",
  "value": (v1/*:: as any*/)
},
v3 = [
  (v2/*:: as any*/)
],
v4 = [
  "scale"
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
            "name": "me",
            "selections": []
          }
        ]
      }
    },
    "name": "RelayRscRootVariablesTestArgumentQuery",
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
            "alias": "panel",
            "args": (v3/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$9f2bd19521cf8546",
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
    "name": "RelayRscRootVariablesTestArgumentQuery",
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
                "name": "RelayRscRootVariablesTestArgumentPanel_user$scale",
                "value": (v1/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootVariablesTestArgumentPanel_user_rsc89b2cf2f$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v3/*:: as any*/),
            "rscRenderID": "rsc-render:v2:43:RelayRscRootVariablesTestArgumentPanel_user:80:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootVariablesTestResolvers:26:RootVariablesArgumentPanel"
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
                "filters": (v4/*:: as any*/),
                "copyField": "rsc$9f2bd19521cf8546",
                "handle": "rsc",
                "key": "9f2bd19521cf8546",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "9f2bd19521cf8546"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "panel"
                  },
                  (v2/*:: as any*/)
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
    "cacheID": "ae44c14b4c3d202b3a5b450ecc9bd08e",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootVariablesTestArgumentQuery",
    "operationKind": "query",
    "text": "query RelayRscRootVariablesTestArgumentQuery(\n  $scale: [Int]\n) {\n  me {\n    ...RelayRscRootVariablesTestArgumentPanel_user_rsc89b2cf2f_ShfEa\n    id\n  }\n}\n\nfragment RelayRscRootVariablesTestArgumentCard_user on User {\n  global: profilePicture(size: $scale) {\n    uri\n  }\n}\n\nfragment RelayRscRootVariablesTestArgumentPanel_user_rsc89b2cf2f_ShfEa on User {\n  local_rsc89b2cf2f: profilePicture(size: [2]) {\n    uri\n  }\n  ...RelayRscRootVariablesTestArgumentCard_user\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscRootVariablesTestArgumentCard_user$normalization.graphql'),
        "fragment": require('./RelayRscRootVariablesTestArgumentCard_user.graphql'),
        "rootVariables": (v4/*:: as any*/)
      }
    ],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootVariablesArgumentPanel",
        "componentModuleProvider": () => require('../RelayRscRootVariablesTestResolvers'),
        "definitionID": "9f2bd19521cf8546",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootVariablesTestArgumentPanel_user_rsc89b2cf2f$normalization.graphql'),
        "readerFragment": require('./RelayRscRootVariablesTestArgumentPanel_user.graphql'),
        "renderID": "rsc-render:v2:43:RelayRscRootVariablesTestArgumentPanel_user:80:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootVariablesTestResolvers:26:RootVariablesArgumentPanel"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "5537d34867fbe50a4e5c1c516d380c2a";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootVariablesTestArgumentQuery$variables,
  RelayRscRootVariablesTestArgumentQuery$data,
>*/);
