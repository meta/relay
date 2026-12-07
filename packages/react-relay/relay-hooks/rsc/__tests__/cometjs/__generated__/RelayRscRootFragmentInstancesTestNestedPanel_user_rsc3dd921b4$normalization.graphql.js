/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c77f1de52d9b4953c8402392c7dadf74>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { NormalizationSplitOperation } from 'relay-runtime';

*/

var node/*: NormalizationSplitOperation*/ = (function(){
var v0 = {
  "kind": "Variable",
  "name": "size",
  "variableName": "RelayRscRootFragmentInstancesTestNestedPanel_user$size"
},
v1 = [
  (v0/*:: as any*/)
];
return {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "RelayRscRootFragmentInstancesTestNestedPanel_user$size"
    }
  ],
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscRootFragmentInstancesTestNestedPanel_user_rsc3dd921b4$normalization",
  "selections": [
    {
      "args": [
        {
          "kind": "Variable",
          "name": "RelayRscRootFragmentInstancesTestBadge_user$size",
          "variableName": "RelayRscRootFragmentInstancesTestNestedPanel_user$size"
        }
      ],
      "fragment": require('./RelayRscRootFragmentInstancesTestBadge_user_rsc3dd921b4$normalization.graphql'),
      "kind": "FragmentSpread",
      "skipCopy": true,
      "rscIdentityArgs": (v1/*:: as any*/),
      "rscRenderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestBadge_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesBadge"
    },
    {
      "kind": "ClientExtension",
      "selections": [
        {
          "alias": null,
          "args": (v1/*:: as any*/),
          "kind": "ScalarField",
          "name": "__id",
          "storageKey": null
        },
        {
          "alias": null,
          "args": (v1/*:: as any*/),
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
            (v0/*:: as any*/)
          ]
        }
      ]
    }
  ]
};
})();

module.exports = node;
