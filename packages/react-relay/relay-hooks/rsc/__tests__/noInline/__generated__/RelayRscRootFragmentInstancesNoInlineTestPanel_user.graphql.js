/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2703de8f8fb851b9aa2832cb448c3926>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootFragmentInstancesNoInlineTestName_user$fragmentType } from "./RelayRscRootFragmentInstancesNoInlineTestName_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesNoInlineTestPanel_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesNoInlineTestPanel_user$data = {
  readonly name: {
    readonly $fragmentSpreads: RelayRscRootFragmentInstancesNoInlineTestName_user$fragmentType,
  },
  readonly picture: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootFragmentInstancesNoInlineTestPanel_user$fragmentType,
};
export type RelayRscRootFragmentInstancesNoInlineTestPanel_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesNoInlineTestPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesNoInlineTestPanel_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "size"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayRscRootFragmentInstancesNoInlineTestPanel_user",
  "selections": [
    {
      "alias": "picture",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "size"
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
            "name": "RelayRscRootFragmentInstancesNoInlineTestName_user"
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

if (__DEV__) {
  (node/*:: as any*/).hash = "48833cfb03b2fa7ef416af853c8b34d1";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesNoInlineTestPanel_user$fragmentType,
  RelayRscRootFragmentInstancesNoInlineTestPanel_user$data,
>*/);
