/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<56912ef3f4d621703ce3f310009a9c00>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestPlural_users$fragmentType: FragmentType;
export type RelayServerValuesTestPlural_users$data = ReadonlyArray<{
  readonly serverValuesTestLength: ?number,
  readonly $fragmentType: RelayServerValuesTestPlural_users$fragmentType,
}>;
export type RelayServerValuesTestPlural_users$key = ReadonlyArray<{
  readonly $data?: RelayServerValuesTestPlural_users$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestPlural_users$fragmentType,
  ...
}>;
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true,
    "serverFragment": true
  },
  "name": "RelayServerValuesTestPlural_users",
  "selections": [
    {
      "alias": "serverValuesTestLength",
      "args": null,
      "kind": "ScalarField",
      "name": "serverValue$b399bccb74e0f37b",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "e06cd8d866ce5a43780e51a6be36118a";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestPlural_users$fragmentType,
  RelayServerValuesTestPlural_users$data,
>*/);
