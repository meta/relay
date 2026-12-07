/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c7111b2f736f8d46f6a8a4cc4808ac15>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootVariablesTestProvidedCard_user$fragmentType } from "./RelayRscRootVariablesTestProvidedCard_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootVariablesTestProvidedPanel_user$fragmentType: FragmentType;
export type RelayRscRootVariablesTestProvidedPanel_user$data = {
  readonly card: {
    readonly $fragmentSpreads: RelayRscRootVariablesTestProvidedCard_user$fragmentType,
  },
  readonly local: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootVariablesTestProvidedPanel_user$fragmentType,
};
export type RelayRscRootVariablesTestProvidedPanel_user$key = {
  readonly $data?: RelayRscRootVariablesTestProvidedPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootVariablesTestProvidedPanel_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = (function(){
var v0 = [
  {
    "kind": "Variable",
    "name": "size",
    "variableName": "__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider"
  }
];
return {
  "argumentDefinitions": [
    {
      "kind": "RootArgument",
      "name": "__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider"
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
  "name": "RelayRscRootVariablesTestProvidedPanel_user",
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
            "name": "RelayRscRootVariablesTestProvidedCard_user"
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
  (node/*:: as any*/).hash = "8f5985163362e0541a8a9547e719a375";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootVariablesTestProvidedPanel_user$fragmentType,
  RelayRscRootVariablesTestProvidedPanel_user$data,
>*/);
