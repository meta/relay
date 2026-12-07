/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<65b9c1a6c405178f5bc60d669ab9f360>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestPlain_name$fragmentType: FragmentType;
export type ExecuteClientOperationTestPlain_name$data = {
  readonly plaintext: ?string,
  readonly $fragmentType: ExecuteClientOperationTestPlain_name$fragmentType,
};
export type ExecuteClientOperationTestPlain_name$key = {
  readonly $data?: ExecuteClientOperationTestPlain_name$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestPlain_name$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestPlain_name",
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
  (node/*:: as any*/).hash = "848bf8705b1137127b845248f07a4edc";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestPlain_name$fragmentType,
  ExecuteClientOperationTestPlain_name$data,
>*/);
