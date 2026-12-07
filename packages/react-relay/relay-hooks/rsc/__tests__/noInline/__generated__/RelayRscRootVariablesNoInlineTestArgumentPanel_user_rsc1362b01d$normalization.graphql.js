/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5326b21c4c4f74efed51d628ba2b72ea>>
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
      "name": "RelayRscRootVariablesNoInlineTestArgumentPanel_user$scale"
    }
  ],
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscRootVariablesNoInlineTestArgumentPanel_user_rsc1362b01d$normalization",
  "selections": [
    {
      "alias": "local_rsc1362b01d",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "RelayRscRootVariablesNoInlineTestArgumentPanel_user$scale"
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
      "fragment": require('./RelayRscRootVariablesNoInlineTestArgumentCard_user$normalization.graphql'),
      "kind": "FragmentSpread"
    }
  ]
};

module.exports = node;
