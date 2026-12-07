/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<b64be25b9f2a7ca4ff66bcbb19de4a0c>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootFragmentInstancesTestPhotoImage_user$fragmentType } from "./RelayRscRootFragmentInstancesTestPhotoImage_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestPhoto_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestPhoto_user$data = {
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestPhotoImage_user$fragmentType,
  readonly $fragmentType: RelayRscRootFragmentInstancesTestPhoto_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestPhoto_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestPhoto_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestPhoto_user$fragmentType,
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
  "name": "RelayRscRootFragmentInstancesTestPhoto_user",
  "selections": [
    {
      "args": [
        {
          "kind": "Variable",
          "name": "width",
          "variableName": "size"
        }
      ],
      "kind": "FragmentSpread",
      "name": "RelayRscRootFragmentInstancesTestPhotoImage_user"
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "f43d2e8e019cd990b80aadd86ddc3d4e";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestPhoto_user$fragmentType,
  RelayRscRootFragmentInstancesTestPhoto_user$data,
>*/);
