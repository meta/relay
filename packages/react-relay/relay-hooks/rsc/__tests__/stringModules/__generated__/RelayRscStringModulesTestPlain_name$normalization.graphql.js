/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<0064a1e0a7302e59f8f2f142a149aa9d>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { NormalizationSplitOperation } from 'relay-runtime';

*/

var node/*: NormalizationSplitOperation*/ = {
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscStringModulesTestPlain_name$normalization",
  "selections": [
    {
      "args": null,
      "fragment": require('./RelayRscStringModulesTestPanel_renderer$normalization.graphql'),
      "kind": "FragmentSpread",
      "skipCopy": true,
      "rscIdentityArgs": null,
      "rscRenderID": "rsc-render:v2:39:RelayRscStringModulesTestPanel_renderer:90:react-relay/relay-hooks/rsc/__tests__/stringModules/RelayRscStringModulesTestPanelResolver:22:StringModulesTestPanel"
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
          "copyField": "rsc$2314f4523f36eec3",
          "handle": "rsc",
          "key": "2314f4523f36eec3",
          "kind": "ScalarHandle",
          "name": "__id",
          "handleArgs": [
            {
              "kind": "Literal",
              "name": "__definitionID",
              "value": "2314f4523f36eec3"
            },
            {
              "kind": "Literal",
              "name": "__responseKey",
              "value": "panel"
            }
          ]
        }
      ]
    }
  ]
};

if (__DEV__) {
  (node/*:: as any*/).hash = "f308114bc37d06740f379d76d5d9ca1c";
}

module.exports = node;
