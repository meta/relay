/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<4963d4a6f4d174206a2341e73a055cf0>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { NormalizationSplitOperation } from 'relay-runtime';

*/

var node/*: NormalizationSplitOperation*/ = {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "RelayRscRootFragmentInstancesTestBadge_user$size"
    }
  ],
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscRootFragmentInstancesTestBadge_user_rsc3dd921b4$normalization",
  "selections": [
    {
      "alias": "profilePicture_rsc3dd921b4",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "RelayRscRootFragmentInstancesTestBadge_user$size"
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
    }
  ]
};

module.exports = node;
