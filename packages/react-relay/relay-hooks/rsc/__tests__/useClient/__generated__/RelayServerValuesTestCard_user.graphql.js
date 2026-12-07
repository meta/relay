/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<858e03536b4c9ebfd22dde9226c8e6bc>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestCard_user$fragmentType: FragmentType;
export type RelayServerValuesTestCard_user$data = {
  readonly serverValuesTestAsync: ?string,
  readonly $fragmentType: RelayServerValuesTestCard_user$fragmentType,
};
export type RelayServerValuesTestCard_user$key = {
  readonly $data?: RelayServerValuesTestCard_user$data,
  readonly $fragmentSpreads: RelayServerValuesTestCard_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayServerValuesTestCard_user",
  "selections": [
    {
      "alias": "serverValuesTestAsync",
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
  (node/*:: as any*/).hash = "45c63ed2e752c2042c5d265007b4844a";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestCard_user$fragmentType,
  RelayServerValuesTestCard_user$data,
>*/);
