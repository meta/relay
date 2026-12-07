/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<87837030b18e5446a1f716862506f7ad>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { NormalizationSplitOperation } from 'relay-runtime';

*/

var node/*: NormalizationSplitOperation*/ = (function(){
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
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscSharedFieldValueTestSecond_user$normalization",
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
    }
  ]
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "cb33ecfd5c20bdbc4bc87e0a14acb5f2";
}

module.exports = node;
