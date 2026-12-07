/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a9aaa91968c4c7529ce0ea2cccd56c7a>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestDeferredBroken_user$fragmentType: FragmentType;
export type ExecuteClientOperationTestDeferredBroken_user$data = {
  readonly broken: ?string,
  readonly $fragmentType: ExecuteClientOperationTestDeferredBroken_user$fragmentType,
};
export type ExecuteClientOperationTestDeferredBroken_user$key = {
  readonly $data?: ExecuteClientOperationTestDeferredBroken_user$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestDeferredBroken_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestDeferredBroken_user",
  "selections": [
    {
      "alias": "broken",
      "args": null,
      "kind": "ScalarField",
      "name": "serverValue$729f13720ac41ee3",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "bd1cb074c6bac3c07284538b09bb8af4";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestDeferredBroken_user$fragmentType,
  ExecuteClientOperationTestDeferredBroken_user$data,
>*/);
