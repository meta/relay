/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<4cfc538019e4d16faa71f262f0e33426>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestName_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestName_user$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayRscRootFragmentInstancesTestName_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestName_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestName_user$data,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestName_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscRootFragmentInstancesTestName_user",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b9646be163a9e9dfc94a8fcae3733509";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestName_user$fragmentType,
  RelayRscRootFragmentInstancesTestName_user$data,
>*/);
