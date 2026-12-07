/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<3bd66eaf3a528c24c14d653ff29a26d0>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestInner_user$fragmentType: FragmentType;
export type ExecuteClientOperationTestInner_user$data = {
  readonly value: ?string,
  readonly $fragmentType: ExecuteClientOperationTestInner_user$fragmentType,
};
export type ExecuteClientOperationTestInner_user$key = {
  readonly $data?: ExecuteClientOperationTestInner_user$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestInner_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestInner_user",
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
  (node/*:: as any*/).hash = "b24e398cbcaa310beee6cbb42124e525";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestInner_user$fragmentType,
  ExecuteClientOperationTestInner_user$data,
>*/);
