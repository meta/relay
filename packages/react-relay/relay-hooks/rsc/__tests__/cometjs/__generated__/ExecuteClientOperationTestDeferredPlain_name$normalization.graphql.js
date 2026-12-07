/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<148eb882ca7185f875f8c60f6be7e440>>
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
  "name": "ExecuteClientOperationTestDeferredPlain_name$normalization",
  "selections": [
    {
      "if": null,
      "kind": "Defer",
      "label": "ExecuteClientOperationTestDeferredPlain_name$defer$plaintext",
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "plaintext",
          "storageKey": null
        }
      ]
    }
  ]
};

if (__DEV__) {
  (node/*:: as any*/).hash = "23359fcaabd070f087a6103b5e22e6d7";
}

module.exports = node;
