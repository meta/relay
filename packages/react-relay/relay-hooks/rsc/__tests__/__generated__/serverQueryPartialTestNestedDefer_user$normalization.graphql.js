/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<d129c86652aa6d55592fa34414fc5c7a>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { NormalizationSplitOperation } from 'relay-runtime';

*/

var node/*: NormalizationSplitOperation*/ = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "kind": "SplitOperation",
  "metadata": {},
  "name": "serverQueryPartialTestNestedDefer_user$normalization",
  "selections": [
    {
      "if": null,
      "kind": "Defer",
      "label": "serverQueryPartialTestNestedDefer_user$defer$name",
      "selections": [
        (v0/*:: as any*/),
        {
          "if": null,
          "kind": "Defer",
          "label": "serverQueryPartialTestNestedDeferName_user$defer$inner",
          "selections": [
            (v0/*:: as any*/)
          ]
        }
      ]
    }
  ]
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "26f051b0ee689924f436f035389fde18";
}

module.exports = node;
