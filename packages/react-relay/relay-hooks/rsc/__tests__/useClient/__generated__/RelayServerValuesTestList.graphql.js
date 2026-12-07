/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<61283ad1b7a890d4e4dc9ddaeaa8305e>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestList$fragmentType: FragmentType;
export type RelayServerValuesTestList$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayServerValuesTestList$fragmentType,
};
export type RelayServerValuesTestList$key = {
  readonly $data?: RelayServerValuesTestList$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestList$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestList",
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
  (node/*:: as any*/).hash = "fc1e2442516a0e57c73c4d5419e23b93";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestList$fragmentType,
  RelayServerValuesTestList$data,
>*/);
