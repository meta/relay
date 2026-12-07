/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<1cf8a8fff445009fa172cc13e0ce5321>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestStaggered$fragmentType: FragmentType;
export type ExecuteClientOperationTestStaggered$data = {
  readonly name: ?string,
  readonly $fragmentType: ExecuteClientOperationTestStaggered$fragmentType,
};
export type ExecuteClientOperationTestStaggered$key = {
  readonly $data?: ExecuteClientOperationTestStaggered$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: ExecuteClientOperationTestStaggered$fragmentType,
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
  "name": "ExecuteClientOperationTestStaggered",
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
  (node/*:: as any*/).hash = "01b52b9dc3d0139d21858e361c521e44";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestStaggered$fragmentType,
  ExecuteClientOperationTestStaggered$data,
>*/);
