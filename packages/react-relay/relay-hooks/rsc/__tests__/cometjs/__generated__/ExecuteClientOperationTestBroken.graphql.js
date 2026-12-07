/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<4b62125db2b7190ddc672805b0749f7c>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestBroken$fragmentType: FragmentType;
export type ExecuteClientOperationTestBroken$data = {
  readonly name: ?string,
  readonly $fragmentType: ExecuteClientOperationTestBroken$fragmentType,
};
export type ExecuteClientOperationTestBroken$key = {
  readonly $data?: ExecuteClientOperationTestBroken$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: ExecuteClientOperationTestBroken$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "cellReaderNode": {
      "selections": [
        {
          "kind": "ScalarField",
          "name": "name"
        }
      ]
    },
    "serverFragment": true
  },
  "name": "ExecuteClientOperationTestBroken",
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
  (node/*:: as any*/).hash = "78a3b3342b701992dca8ac0f7cd8c390";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestBroken$fragmentType,
  ExecuteClientOperationTestBroken$data,
>*/);
