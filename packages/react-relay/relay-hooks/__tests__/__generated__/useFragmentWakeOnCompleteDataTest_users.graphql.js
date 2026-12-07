/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a6e67c454ad3a4b5af3d70747cee2049>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useFragmentWakeOnCompleteDataTest_users$fragmentType: FragmentType;
export type useFragmentWakeOnCompleteDataTest_users$data = ReadonlyArray<{
  readonly name: ?string,
  readonly $fragmentType: useFragmentWakeOnCompleteDataTest_users$fragmentType,
}>;
export type useFragmentWakeOnCompleteDataTest_users$key = ReadonlyArray<{
  readonly $data?: useFragmentWakeOnCompleteDataTest_users$data,
  readonly $fragmentSpreads: useFragmentWakeOnCompleteDataTest_users$fragmentType,
  ...
}>;
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "useFragmentWakeOnCompleteDataTest_users",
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
  (node/*:: as any*/).hash = "11b94ed1818c1b2182b6bffaad3f4ff0";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useFragmentWakeOnCompleteDataTest_users$fragmentType,
  useFragmentWakeOnCompleteDataTest_users$data,
>*/);
