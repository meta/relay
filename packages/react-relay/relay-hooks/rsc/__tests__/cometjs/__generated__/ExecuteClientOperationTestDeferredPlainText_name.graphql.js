/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<38d90f065fd5b15abf37bad26a5b5bbb>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestDeferredPlainText_name$fragmentType: FragmentType;
export type ExecuteClientOperationTestDeferredPlainText_name$data = {
  readonly plaintext: ?string,
  readonly $fragmentType: ExecuteClientOperationTestDeferredPlainText_name$fragmentType,
};
export type ExecuteClientOperationTestDeferredPlainText_name$key = {
  readonly $data?: ExecuteClientOperationTestDeferredPlainText_name$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestDeferredPlainText_name$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestDeferredPlainText_name",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "plaintext",
      "storageKey": null
    }
  ],
  "type": "PlainUserNameRenderer",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b6df3bb9cb74bcede0a19075f04f4528";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestDeferredPlainText_name$fragmentType,
  ExecuteClientOperationTestDeferredPlainText_name$data,
>*/);
