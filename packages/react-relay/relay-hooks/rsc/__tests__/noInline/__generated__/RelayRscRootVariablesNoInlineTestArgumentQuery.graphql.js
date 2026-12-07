/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<64aa17e5a6a8c0132f58752d3aefd7f3>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootVariablesNoInlineTestArgumentQuery$variables = {
  scale?: ?ReadonlyArray<?number>,
};
export type RelayRscRootVariablesNoInlineTestArgumentQuery$data = {
  readonly me: ?{
    readonly panel: Node,
  },
};
export type RelayRscRootVariablesNoInlineTestArgumentQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootVariablesNoInlineTestArgumentQuery$data,
  variables: RelayRscRootVariablesNoInlineTestArgumentQuery$variables,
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
    "metadata": null,
    "name": "RelayRscRootVariablesNoInlineTestArgumentQuery",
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
            "name": "rsc$3168bd6a96295647",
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
    "name": "RelayRscRootVariablesNoInlineTestArgumentQuery",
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
                "name": "RelayRscRootVariablesNoInlineTestArgumentPanel_user$scale",
                "value": (v1/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootVariablesNoInlineTestArgumentPanel_user_rsc1362b01d$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v3/*:: as any*/),
            "rscRenderID": "rsc-render:v2:51:RelayRscRootVariablesNoInlineTestArgumentPanel_user:89:react-relay/relay-hooks/rsc/__tests__/noInline/RelayRscRootVariablesNoInlineTestResolvers:34:RootVariablesNoInlineArgumentPanel"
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
                "copyField": "rsc$3168bd6a96295647",
                "handle": "rsc",
                "key": "3168bd6a96295647",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "3168bd6a96295647"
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
    "cacheID": "4e84f2edc018cab07ac735f8834f387a",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootVariablesNoInlineTestArgumentQuery",
    "operationKind": "query",
    "text": "query RelayRscRootVariablesNoInlineTestArgumentQuery(\n  $scale: [Int]\n) {\n  me {\n    ...RelayRscRootVariablesNoInlineTestArgumentPanel_user_rsc1362b01d_ShfEa\n    id\n  }\n}\n\nfragment RelayRscRootVariablesNoInlineTestArgumentCard_user on User {\n  global: profilePicture(size: $scale) {\n    uri\n  }\n}\n\nfragment RelayRscRootVariablesNoInlineTestArgumentPanel_user_rsc1362b01d_ShfEa on User {\n  local_rsc1362b01d: profilePicture(size: [2]) {\n    uri\n  }\n  ...RelayRscRootVariablesNoInlineTestArgumentCard_user\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscRootVariablesNoInlineTestArgumentCard_user$normalization.graphql'),
        "fragment": require('./RelayRscRootVariablesNoInlineTestArgumentCard_user.graphql'),
        "rootVariables": (v4/*:: as any*/)
      }
    ],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootVariablesNoInlineArgumentPanel",
        "componentModuleProvider": () => require('../RelayRscRootVariablesNoInlineTestResolvers'),
        "definitionID": "3168bd6a96295647",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootVariablesNoInlineTestArgumentPanel_user_rsc1362b01d$normalization.graphql'),
        "readerFragment": require('./RelayRscRootVariablesNoInlineTestArgumentPanel_user.graphql'),
        "renderID": "rsc-render:v2:51:RelayRscRootVariablesNoInlineTestArgumentPanel_user:89:react-relay/relay-hooks/rsc/__tests__/noInline/RelayRscRootVariablesNoInlineTestResolvers:34:RootVariablesNoInlineArgumentPanel"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "9cc57c0f91c44a5d6131fb54346c483e";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootVariablesNoInlineTestArgumentQuery$variables,
  RelayRscRootVariablesNoInlineTestArgumentQuery$data,
>*/);
