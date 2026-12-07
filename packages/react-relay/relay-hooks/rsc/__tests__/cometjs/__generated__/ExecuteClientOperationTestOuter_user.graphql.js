/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<92ccbad1a805bcbdc6e631e9da296b38>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { ExecuteClientOperationTestInner_user$fragmentType } from "./ExecuteClientOperationTestInner_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestOuter_user$fragmentType: FragmentType;
export type ExecuteClientOperationTestOuter_user$data = {
  readonly name: ?string,
  readonly $fragmentSpreads: ExecuteClientOperationTestInner_user$fragmentType,
  readonly $fragmentType: ExecuteClientOperationTestOuter_user$fragmentType,
};
export type ExecuteClientOperationTestOuter_user$key = {
  readonly $data?: ExecuteClientOperationTestOuter_user$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestOuter_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestOuter_user",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "kind": "Defer",
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "ExecuteClientOperationTestInner_user"
        }
      ]
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "48288766cd4ab96d000ab316d9928289";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestOuter_user$fragmentType,
  ExecuteClientOperationTestOuter_user$data,
>*/);
