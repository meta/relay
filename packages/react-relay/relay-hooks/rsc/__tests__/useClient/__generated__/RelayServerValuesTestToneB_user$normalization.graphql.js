/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<d8aa2eb2a7e1c41acc486672f14bb7c4>>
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
  "kind": "Literal",
  "name": "tone",
  "value": "B"
},
v1 = [
  (v0/*:: as any*/)
];
return {
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayServerValuesTestToneB_user$normalization",
  "selections": [
    {
      "args": null,
      "fragment": require('./RelayServerValuesTestTone$normalization.graphql'),
      "kind": "FragmentSpread",
      "skipCopy": true,
      "rscIdentityArgs": (v1/*:: as any*/),
      "rscRenderID": "rsc-render:v2:25:RelayServerValuesTestTone:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:20:serverValuesTestTone"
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
            "tone"
          ],
          "copyField": "serverValue$45eb1b9841e82303",
          "handle": "rsc",
          "key": "45eb1b9841e82303",
          "kind": "ScalarHandle",
          "name": "__id",
          "handleArgs": [
            {
              "kind": "Literal",
              "name": "__definitionID",
              "value": "45eb1b9841e82303"
            },
            {
              "kind": "Literal",
              "name": "__responseKey",
              "value": "serverValuesTestTone"
            },
            (v0/*:: as any*/)
          ]
        }
      ]
    }
  ]
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "b2612e5c29d0dd58fe43055485699f02";
}

module.exports = node;
