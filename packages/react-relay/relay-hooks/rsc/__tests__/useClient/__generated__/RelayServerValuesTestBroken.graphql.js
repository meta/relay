/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<cab1727ac90954e35310edf974776654>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestBroken$fragmentType: FragmentType;
export type RelayServerValuesTestBroken$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayServerValuesTestBroken$fragmentType,
};
export type RelayServerValuesTestBroken$key = {
  readonly $data?: RelayServerValuesTestBroken$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestBroken$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestBroken",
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
  (node/*:: as any*/).hash = "2ccf4efad86f51a54466a5621682a209";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestBroken$fragmentType,
  RelayServerValuesTestBroken$data,
>*/);
