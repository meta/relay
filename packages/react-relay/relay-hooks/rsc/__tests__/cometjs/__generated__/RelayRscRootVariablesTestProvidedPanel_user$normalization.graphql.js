/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c12ef871291f8b899420ba8fa32886dd>>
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
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayRscRootVariablesTestProvidedPanel_user$normalization",
  "selections": [
    {
      "alias": "local",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider"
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

if (__DEV__) {
  (node/*:: as any*/).hash = "8f5985163362e0541a8a9547e719a375";
}

module.exports = node;
