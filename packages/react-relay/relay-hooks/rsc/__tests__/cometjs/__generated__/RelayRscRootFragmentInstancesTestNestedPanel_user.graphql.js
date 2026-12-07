/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<117df8d64152a4be23111699ffa59bcb>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { Node } from "react";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestNestedPanel_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestNestedPanel_user$data = {
  readonly rootFragmentInstancesBadge: Node,
  readonly $fragmentType: RelayRscRootFragmentInstancesTestNestedPanel_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestNestedPanel_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestNestedPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestNestedPanel_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "size"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "cellReaderNode": {
      "selections": []
    },
    "serverFragment": true
  },
  "name": "RelayRscRootFragmentInstancesTestNestedPanel_user",
  "selections": [
    {
      "alias": "rootFragmentInstancesBadge",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "size"
        }
      ],
      "kind": "ScalarField",
      "name": "rsc$e55a279afae1d8bd",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "2f981a68622e900f673185dbdaf9960e";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestNestedPanel_user$fragmentType,
  RelayRscRootFragmentInstancesTestNestedPanel_user$data,
>*/);
