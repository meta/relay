/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<3214a1827405cdaa1649676f8eb7f43e>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestValue$fragmentType: FragmentType;
export type ExecuteClientOperationTestValue$data = {
  readonly name: ?string,
  readonly $fragmentType: ExecuteClientOperationTestValue$fragmentType,
};
export type ExecuteClientOperationTestValue$key = {
  readonly $data?: ExecuteClientOperationTestValue$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: ExecuteClientOperationTestValue$fragmentType,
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
  "name": "ExecuteClientOperationTestValue",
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
  (node/*:: as any*/).hash = "1289d995596b484b77822f3bf774683e";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestValue$fragmentType,
  ExecuteClientOperationTestValue$data,
>*/);
