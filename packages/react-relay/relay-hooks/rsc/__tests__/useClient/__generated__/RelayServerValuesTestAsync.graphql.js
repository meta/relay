/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c072a3d982a7a712f686edaaeede1f0d>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestAsync$fragmentType: FragmentType;
export type RelayServerValuesTestAsync$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayServerValuesTestAsync$fragmentType,
};
export type RelayServerValuesTestAsync$key = {
  readonly $data?: RelayServerValuesTestAsync$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestAsync$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestAsync",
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
  (node/*:: as any*/).hash = "d05963748ee1fb5362d7781e8c9c5af7";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestAsync$fragmentType,
  RelayServerValuesTestAsync$data,
>*/);
