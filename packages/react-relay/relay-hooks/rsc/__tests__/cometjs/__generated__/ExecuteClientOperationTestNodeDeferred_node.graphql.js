/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2b646abf42940fa82551cf9687e6d1b6>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestNodeDeferred_node$fragmentType: FragmentType;
export type ExecuteClientOperationTestNodeDeferred_node$data = {
  readonly value?: ?string,
  readonly $fragmentType: ExecuteClientOperationTestNodeDeferred_node$fragmentType,
};
export type ExecuteClientOperationTestNodeDeferred_node$key = {
  readonly $data?: ExecuteClientOperationTestNodeDeferred_node$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestNodeDeferred_node$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestNodeDeferred_node",
  "selections": [
    {
      "kind": "InlineFragment",
      "selections": [
        {
          "alias": "value",
          "args": null,
          "kind": "ScalarField",
          "name": "serverValue$b31d5f100a096cff",
          "storageKey": null
        }
      ],
      "type": "User",
      "abstractKey": null
    }
  ],
  "type": "Node",
  "abstractKey": "__isNode"
};

if (__DEV__) {
  (node/*:: as any*/).hash = "32533d728901fb745bd710de1a70b13f";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestNodeDeferred_node$fragmentType,
  ExecuteClientOperationTestNodeDeferred_node$data,
>*/);
