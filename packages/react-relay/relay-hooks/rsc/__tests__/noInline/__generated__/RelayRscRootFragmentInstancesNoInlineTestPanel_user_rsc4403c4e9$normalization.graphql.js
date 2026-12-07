/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<7111354c66649a86c2582c48c91c92e7>>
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
      "name": "RelayRscRootFragmentInstancesNoInlineTestPanel_user$size"
    }
  ],
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscRootFragmentInstancesNoInlineTestPanel_user_rsc4403c4e9$normalization",
  "selections": [
    {
      "alias": "picture_rsc4403c4e9",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "RelayRscRootFragmentInstancesNoInlineTestPanel_user$size"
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
      "fragment": require('./RelayRscRootFragmentInstancesNoInlineTestName_user$normalization.graphql'),
      "kind": "FragmentSpread"
    }
  ]
};

module.exports = node;
