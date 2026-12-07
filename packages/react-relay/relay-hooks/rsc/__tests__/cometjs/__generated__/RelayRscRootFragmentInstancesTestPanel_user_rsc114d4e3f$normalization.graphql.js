/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<979cc0458458f038e8bfbdde2c0a988c>>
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
      "name": "RelayRscRootFragmentInstancesTestPanel_user$size"
    }
  ],
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscRootFragmentInstancesTestPanel_user_rsc114d4e3f$normalization",
  "selections": [
    {
      "alias": "picture_rsc114d4e3f",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "RelayRscRootFragmentInstancesTestPanel_user$size"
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ]
};

module.exports = node;
