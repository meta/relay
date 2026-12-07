/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c6ef9edb62c1b0014df700934c6a3fa7>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootVariablesTestArgumentCard_user$fragmentType } from "./RelayRscRootVariablesTestArgumentCard_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootVariablesTestArgumentPanel_user$fragmentType: FragmentType;
export type RelayRscRootVariablesTestArgumentPanel_user$data = {
  readonly card: {
    readonly $fragmentSpreads: RelayRscRootVariablesTestArgumentCard_user$fragmentType,
  },
  readonly local: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootVariablesTestArgumentPanel_user$fragmentType,
};
export type RelayRscRootVariablesTestArgumentPanel_user$key = {
  readonly $data?: RelayRscRootVariablesTestArgumentPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootVariablesTestArgumentPanel_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = (function(){
var v0 = [
  {
    "kind": "Variable",
    "name": "size",
    "variableName": "scale"
  }
];
return {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "scale"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "cellReaderNode": {
      "selections": [
        {
          "kind": "LinkedField",
          "name": "profilePicture",
          "args": (v0/*:: as any*/),
          "selections": [
            {
              "kind": "ScalarField",
              "name": "uri"
            }
          ]
        }
      ]
    },
    "serverFragment": true
  },
  "name": "RelayRscRootVariablesTestArgumentPanel_user",
  "selections": [
    {
      "alias": "local",
      "args": (v0/*:: as any*/),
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
      "fragment": {
        "kind": "InlineFragment",
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RelayRscRootVariablesTestArgumentCard_user"
          }
        ],
        "type": "User",
        "abstractKey": null
      },
      "kind": "AliasedInlineFragmentSpread",
      "name": "card"
    }
  ],
  "type": "User",
  "abstractKey": null
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "6eabf3adbdf385bc79cc44b478724def";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootVariablesTestArgumentPanel_user$fragmentType,
  RelayRscRootVariablesTestArgumentPanel_user$data,
>*/);
