/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<eea9222fff61afb0c48eeedd74a22fc1>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestNonNullJSON$fragmentType: FragmentType;
export type RelayServerValuesTestNonNullJSON$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayServerValuesTestNonNullJSON$fragmentType,
};
export type RelayServerValuesTestNonNullJSON$key = {
  readonly $data?: RelayServerValuesTestNonNullJSON$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestNonNullJSON$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestNonNullJSON",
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
  (node/*:: as any*/).hash = "7ce99cd1e6b47cb325db70d44aa4d242";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestNonNullJSON$fragmentType,
  RelayServerValuesTestNonNullJSON$data,
>*/);
