/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<fe6ebccab230cce3b7249b8a6cf558ff>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootVariablesNoInlineTestArgumentCard_user$fragmentType } from "./RelayRscRootVariablesNoInlineTestArgumentCard_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootVariablesNoInlineTestArgumentPanel_user$fragmentType: FragmentType;
export type RelayRscRootVariablesNoInlineTestArgumentPanel_user$data = {
  readonly card: {
    readonly $fragmentSpreads: RelayRscRootVariablesNoInlineTestArgumentCard_user$fragmentType,
  },
  readonly local: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootVariablesNoInlineTestArgumentPanel_user$fragmentType,
};
export type RelayRscRootVariablesNoInlineTestArgumentPanel_user$key = {
  readonly $data?: RelayRscRootVariablesNoInlineTestArgumentPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootVariablesNoInlineTestArgumentPanel_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "scale"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayRscRootVariablesNoInlineTestArgumentPanel_user",
  "selections": [
    {
      "alias": "local",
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
            "name": "RelayRscRootVariablesNoInlineTestArgumentCard_user"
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

if (__DEV__) {
  (node/*:: as any*/).hash = "2db72f2cedc1f421de78db1798f43a9d";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootVariablesNoInlineTestArgumentPanel_user$fragmentType,
  RelayRscRootVariablesNoInlineTestArgumentPanel_user$data,
>*/);
