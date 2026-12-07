/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<b6bc1dee9cbde151811037487b46123b>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { ExecuteClientOperationTestDeferredPlainText_name$fragmentType } from "./ExecuteClientOperationTestDeferredPlainText_name.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestDeferredPlain_name$fragmentType: FragmentType;
export type ExecuteClientOperationTestDeferredPlain_name$data = {
  readonly $fragmentSpreads: ExecuteClientOperationTestDeferredPlainText_name$fragmentType,
  readonly $fragmentType: ExecuteClientOperationTestDeferredPlain_name$fragmentType,
};
export type ExecuteClientOperationTestDeferredPlain_name$key = {
  readonly $data?: ExecuteClientOperationTestDeferredPlain_name$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestDeferredPlain_name$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestDeferredPlain_name",
  "selections": [
    {
      "kind": "Defer",
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "ExecuteClientOperationTestDeferredPlainText_name"
        }
      ]
    }
  ],
  "type": "PlainUserNameRenderer",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "23359fcaabd070f087a6103b5e22e6d7";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestDeferredPlain_name$fragmentType,
  ExecuteClientOperationTestDeferredPlain_name$data,
>*/);
