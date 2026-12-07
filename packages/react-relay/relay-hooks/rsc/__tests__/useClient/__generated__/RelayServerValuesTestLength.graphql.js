/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<3f48e87847a7b8bb91db7b4c16549728>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestLength$fragmentType: FragmentType;
export type RelayServerValuesTestLength$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayServerValuesTestLength$fragmentType,
};
export type RelayServerValuesTestLength$key = {
  readonly $data?: RelayServerValuesTestLength$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestLength$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestLength",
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
  (node/*:: as any*/).hash = "3474018db763559efc1c1a79f6b18293";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestLength$fragmentType,
  RelayServerValuesTestLength$data,
>*/);
