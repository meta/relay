/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<1e6d3b7b90fad07587ec333648977da9>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestTone$fragmentType: FragmentType;
export type RelayServerValuesTestTone$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayServerValuesTestTone$fragmentType,
};
export type RelayServerValuesTestTone$key = {
  readonly $data?: RelayServerValuesTestTone$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestTone$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestTone",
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
  (node/*:: as any*/).hash = "e84c90ac64159240f06b3ab07f31e9e9";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestTone$fragmentType,
  RelayServerValuesTestTone$data,
>*/);
