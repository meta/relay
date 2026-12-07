/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<6533c23a0402784360bf4fbd00a7f556>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { Node } from "react";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscSharedFieldValueTestFirst_user$fragmentType: FragmentType;
export type RelayRscSharedFieldValueTestFirst_user$data = {
  readonly rootFragmentInstancesBadge: Node,
  readonly $fragmentType: RelayRscSharedFieldValueTestFirst_user$fragmentType,
};
export type RelayRscSharedFieldValueTestFirst_user$key = {
  readonly $data?: RelayRscSharedFieldValueTestFirst_user$data,
  readonly $fragmentSpreads: RelayRscSharedFieldValueTestFirst_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscSharedFieldValueTestFirst_user",
  "selections": [
    {
      "alias": "rootFragmentInstancesBadge",
      "args": [
        {
          "kind": "Literal",
          "name": "size",
          "value": [
            32
          ]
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
  (node/*:: as any*/).hash = "638cc4b3ddfd696077de61bd51c90d9e";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscSharedFieldValueTestFirst_user$fragmentType,
  RelayRscSharedFieldValueTestFirst_user$data,
>*/);
