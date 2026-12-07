/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a70bfb539b7ea6026d3cdaa0d12d22ec>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { NormalizationSplitOperation } from 'relay-runtime';

*/

var node/*: NormalizationSplitOperation*/ = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "uri",
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "RelayRscRootVariablesTestArgumentPanel_user$scale"
    }
  ],
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscRootVariablesTestArgumentPanel_user_rsc89b2cf2f$normalization",
  "selections": [
    {
      "alias": "local_rsc89b2cf2f",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "RelayRscRootVariablesTestArgumentPanel_user$scale"
        }
      ],
      "concreteType": "Image",
      "kind": "LinkedField",
      "name": "profilePicture",
      "plural": false,
      "selections": (v0/*:: as any*/),
      "storageKey": null
    },
    {
      "alias": "global",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "scale"
        }
      ],
      "concreteType": "Image",
      "kind": "LinkedField",
      "name": "profilePicture",
      "plural": false,
      "selections": (v0/*:: as any*/),
      "storageKey": null
    }
  ]
};
})();

module.exports = node;
