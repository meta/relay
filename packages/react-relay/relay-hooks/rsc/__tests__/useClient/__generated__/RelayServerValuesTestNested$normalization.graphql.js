/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<12adb970f22ea02c53d74eda8b30c820>>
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
  "name": "RelayServerValuesTestNested$normalization",
  "selections": [
    {
      "args": null,
      "fragment": require('./RelayServerValuesTestAsync$normalization.graphql'),
      "kind": "FragmentSpread",
      "skipCopy": true,
      "rscIdentityArgs": null,
      "rscRenderID": "rsc-render:v2:26:RelayServerValuesTestAsync:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:21:serverValuesTestAsync"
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
          "copyField": "serverValue$af96938a163b0bff",
          "handle": "rsc",
          "key": "af96938a163b0bff",
          "kind": "ScalarHandle",
          "name": "__id",
          "handleArgs": [
            {
              "kind": "Literal",
              "name": "__definitionID",
              "value": "af96938a163b0bff"
            },
            {
              "kind": "Literal",
              "name": "__responseKey",
              "value": "inner"
            }
          ]
        }
      ]
    }
  ]
};

if (__DEV__) {
  (node/*:: as any*/).hash = "5a45ea72970db4279bb863a9af99a8d6";
}

module.exports = node;
