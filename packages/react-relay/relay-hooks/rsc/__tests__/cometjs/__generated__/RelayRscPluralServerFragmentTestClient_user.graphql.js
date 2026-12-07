/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<811e5d632955d2ac2b13599bffd142e0>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscPluralServerFragmentTestClient_user$fragmentType: FragmentType;
export type RelayRscPluralServerFragmentTestClient_user$data = {
  readonly name: ?string,
  readonly $fragmentType: RelayRscPluralServerFragmentTestClient_user$fragmentType,
};
export type RelayRscPluralServerFragmentTestClient_user$key = {
  readonly $data?: RelayRscPluralServerFragmentTestClient_user$data,
  readonly $fragmentSpreads: RelayRscPluralServerFragmentTestClient_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscPluralServerFragmentTestClient_user",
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
  (node/*:: as any*/).hash = "6c7f7f8b44e249291980a71a27ebb0f7";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscPluralServerFragmentTestClient_user$fragmentType,
  RelayRscPluralServerFragmentTestClient_user$data,
>*/);
