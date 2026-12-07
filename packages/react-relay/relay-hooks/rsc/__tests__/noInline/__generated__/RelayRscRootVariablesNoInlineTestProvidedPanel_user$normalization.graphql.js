/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2da1abf49076930559b5580f44a73b37>>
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
  "name": "RelayRscRootVariablesNoInlineTestProvidedPanel_user$normalization",
  "selections": [
    {
      "alias": "local",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "__relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider"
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
      "fragment": require('./RelayRscRootVariablesNoInlineTestProvidedCard_user$normalization.graphql'),
      "kind": "FragmentSpread"
    }
  ]
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b6283f459a2e5522420931414f89e63c";
}

module.exports = node;
