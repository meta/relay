/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a387b547d23ac63bbaf8bf6a2c5fc90e>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestNested$fragmentType: FragmentType;
export type RelayServerValuesTestNested$data = {
  readonly inner: ?string,
  readonly $fragmentType: RelayServerValuesTestNested$fragmentType,
};
export type RelayServerValuesTestNested$key = {
  readonly $data?: RelayServerValuesTestNested$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestNested$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestNested",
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
  (node/*:: as any*/).hash = "5a45ea72970db4279bb863a9af99a8d6";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestNested$fragmentType,
  RelayServerValuesTestNested$data,
>*/);
