/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<87374cabd88edde64d1c8f64fd905bff>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesNoInlineTestName_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesNoInlineTestName_user$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayRscRootFragmentInstancesNoInlineTestName_user$fragmentType,
};
export type RelayRscRootFragmentInstancesNoInlineTestName_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesNoInlineTestName_user$data,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesNoInlineTestName_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscRootFragmentInstancesNoInlineTestName_user",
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
  (node/*:: as any*/).hash = "1b961d2bab6ed814a40d822d11668f54";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesNoInlineTestName_user$fragmentType,
  RelayRscRootFragmentInstancesNoInlineTestName_user$data,
>*/);
