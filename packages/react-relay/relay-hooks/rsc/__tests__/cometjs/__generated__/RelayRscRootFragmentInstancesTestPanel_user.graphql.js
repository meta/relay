/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<51a10e1260c87199888512baf69af3c6>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootFragmentInstancesTestName_user$fragmentType } from "./RelayRscRootFragmentInstancesTestName_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestPanel_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestPanel_user$data = {
  readonly name: {
    readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestName_user$fragmentType,
  },
  readonly picture: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootFragmentInstancesTestPanel_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestPanel_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestPanel_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = (function(){
var v0 = [
  {
    "kind": "Variable",
    "name": "size",
    "variableName": "size"
  }
];
return {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "size"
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
  "name": "RelayRscRootFragmentInstancesTestPanel_user",
  "selections": [
    {
      "alias": "picture",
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
            "name": "RelayRscRootFragmentInstancesTestName_user"
          }
        ],
        "type": "User",
        "abstractKey": null
      },
      "kind": "AliasedInlineFragmentSpread",
      "name": "name"
    }
  ],
  "type": "User",
  "abstractKey": null
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "9dc1a7f546da1cc544f5dd3dcf41dd5e";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestPanel_user$fragmentType,
  RelayRscRootFragmentInstancesTestPanel_user$data,
>*/);
