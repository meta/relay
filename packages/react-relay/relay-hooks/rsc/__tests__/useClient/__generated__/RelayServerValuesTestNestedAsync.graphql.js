/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5523bc6bd766d9fe26bbe6e4b4cd4d9b>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestNestedAsync$fragmentType: FragmentType;
export type RelayServerValuesTestNestedAsync$data = {
  readonly inner: ?string,
  readonly $fragmentType: RelayServerValuesTestNestedAsync$fragmentType,
};
export type RelayServerValuesTestNestedAsync$key = {
  readonly $data?: RelayServerValuesTestNestedAsync$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestNestedAsync$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestNestedAsync",
  "selections": [
    {
      "alias": "inner",
      "args": null,
      "kind": "ScalarField",
      "name": "serverValue$af96938a163b0bff",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "58c05fc12376791cadc4cca030403b41";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestNestedAsync$fragmentType,
  RelayServerValuesTestNestedAsync$data,
>*/);
