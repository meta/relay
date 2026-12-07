/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c29ad2d9432af4b6a1c89111aa593100>>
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
  "name": "RelayServerValuesTestToneB_user$handoffNormalization",
  "selections": [
    {
      "alias": "serverValuesTestTone",
      "args": [
        {
          "kind": "Literal",
          "name": "tone",
          "value": "B"
        }
      ],
      "kind": "ScalarField",
      "name": "serverValue$45eb1b9841e82303",
      "storageKey": null
    }
  ]
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b2612e5c29d0dd58fe43055485699f02";
}

module.exports = node;
