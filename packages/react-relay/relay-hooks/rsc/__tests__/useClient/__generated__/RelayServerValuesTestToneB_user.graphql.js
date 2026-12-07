/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<85dae3f2f732769c64f381eb4bfc0cc1>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestToneB_user$fragmentType: FragmentType;
export type RelayServerValuesTestToneB_user$data = {
  readonly serverValuesTestTone: ?string,
  readonly $fragmentType: RelayServerValuesTestToneB_user$fragmentType,
};
export type RelayServerValuesTestToneB_user$key = {
  readonly $data?: RelayServerValuesTestToneB_user$data,
  readonly $fragmentSpreads: RelayServerValuesTestToneB_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayServerValuesTestToneB_user",
  "selections": [
    {
      "alias": "serverValuesTestTone",
      "args": [
        {
          "kind": "Literal",
          "name": "tone",
          "value": "B"
        }
      ],
      "kind": "ScalarField",
      "name": "serverValue$45eb1b9841e82303",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b2612e5c29d0dd58fe43055485699f02";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestToneB_user$fragmentType,
  RelayServerValuesTestToneB_user$data,
>*/);
