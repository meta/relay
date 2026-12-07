/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<801bc69ba95a97c1ec0bc12bd26d387f>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestDeferred_user$fragmentType: FragmentType;
export type ExecuteClientOperationTestDeferred_user$data = {
  readonly value: ?string,
  readonly $fragmentType: ExecuteClientOperationTestDeferred_user$fragmentType,
};
export type ExecuteClientOperationTestDeferred_user$key = {
  readonly $data?: ExecuteClientOperationTestDeferred_user$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestDeferred_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestDeferred_user",
  "selections": [
    {
      "alias": "value",
      "args": null,
      "kind": "ScalarField",
      "name": "serverValue$b31d5f100a096cff",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "d2c77a0ad31cb55ffa957c5e3cf8bbd5";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestDeferred_user$fragmentType,
  ExecuteClientOperationTestDeferred_user$data,
>*/);
