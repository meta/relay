/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<15ab44da8fa0bee418212848cc700ca3>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestClientPhoto_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestClientPhoto_user$data = {
  readonly profilePicture: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootFragmentInstancesTestClientPhoto_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestClientPhoto_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestClientPhoto_user$data,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestClientPhoto_user$fragmentType,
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
  "metadata": null,
  "name": "RelayRscRootFragmentInstancesTestClientPhoto_user",
  "selections": [
    {
      "alias": null,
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
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "4ceffb829bce890a7b479cb9df5bbfcf";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestClientPhoto_user$fragmentType,
  RelayRscRootFragmentInstancesTestClientPhoto_user$data,
>*/);
