/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<83fe0a8c71dfb71f7bdcd539a4e2f09e>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootFragmentInstancesTestPhoto_user$fragmentType } from "./RelayRscRootFragmentInstancesTestPhoto_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestPhotoPanel_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestPhotoPanel_user$data = {
  readonly $serverFragment: true,
  readonly name: ?string,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestPhoto_user$fragmentType,
  readonly $fragmentType: RelayRscRootFragmentInstancesTestPhotoPanel_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestPhotoPanel_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestPhotoPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestPhotoPanel_user$fragmentType,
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
    "cellReaderNode": {
      "selections": [
        {
          "kind": "ScalarField",
          "name": "name"
        }
      ]
    },
    "serverFragment": true
  },
  "name": "RelayRscRootFragmentInstancesTestPhotoPanel_user",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "size"
        }
      ],
      "kind": "FragmentSpread",
      "name": "RelayRscRootFragmentInstancesTestPhoto_user"
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "7b0186777b7e962d7ee74c286215bcaa";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestPhotoPanel_user$fragmentType,
  RelayRscRootFragmentInstancesTestPhotoPanel_user$data,
>*/);
