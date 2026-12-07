/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<decc44e04ecb2f4220be9eba1aa79945>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestPanel_user$fragmentType: FragmentType;
export type ExecuteClientOperationTestPanel_user$data = {
  readonly name: ?string,
  readonly $fragmentType: ExecuteClientOperationTestPanel_user$fragmentType,
};
export type ExecuteClientOperationTestPanel_user$key = {
  readonly $data?: ExecuteClientOperationTestPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: ExecuteClientOperationTestPanel_user$fragmentType,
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
  "name": "ExecuteClientOperationTestPanel_user",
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
  (node/*:: as any*/).hash = "32eaff3f6e9fd4cb0a0cdda712a508aa";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestPanel_user$fragmentType,
  ExecuteClientOperationTestPanel_user$data,
>*/);
