/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<583a43a86951f3f3e1b98a535d7f1c7f>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestAsync$fragmentType: FragmentType;
export type ExecuteClientOperationTestAsync$data = {
  readonly name: ?string,
  readonly $fragmentType: ExecuteClientOperationTestAsync$fragmentType,
};
export type ExecuteClientOperationTestAsync$key = {
  readonly $data?: ExecuteClientOperationTestAsync$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: ExecuteClientOperationTestAsync$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "ExecuteClientOperationTestAsync",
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
  (node/*:: as any*/).hash = "f77920027c5e2ba6a55e7d3f34d12475";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestAsync$fragmentType,
  ExecuteClientOperationTestAsync$data,
>*/);
