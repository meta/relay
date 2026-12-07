/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c6d37830295a42243c4eb87915670c10>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestStreamedInner_user$fragmentType: FragmentType;
export type ExecuteClientOperationTestStreamedInner_user$data = {
  readonly value: ?string,
  readonly $fragmentType: ExecuteClientOperationTestStreamedInner_user$fragmentType,
};
export type ExecuteClientOperationTestStreamedInner_user$key = {
  readonly $data?: ExecuteClientOperationTestStreamedInner_user$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestStreamedInner_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestStreamedInner_user",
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
  (node/*:: as any*/).hash = "a668a05bd3cedb05981ec8d59c55a131";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestStreamedInner_user$fragmentType,
  ExecuteClientOperationTestStreamedInner_user$data,
>*/);
