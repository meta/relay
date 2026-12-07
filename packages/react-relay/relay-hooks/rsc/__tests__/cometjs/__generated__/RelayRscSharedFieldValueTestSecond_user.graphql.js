/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<784576ac9576cae03854964f399719d9>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { Node } from "react";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscSharedFieldValueTestSecond_user$fragmentType: FragmentType;
export type RelayRscSharedFieldValueTestSecond_user$data = {
  readonly rootFragmentInstancesBadge: Node,
  readonly $fragmentType: RelayRscSharedFieldValueTestSecond_user$fragmentType,
};
export type RelayRscSharedFieldValueTestSecond_user$key = {
  readonly $data?: RelayRscSharedFieldValueTestSecond_user$data,
  readonly $fragmentSpreads: RelayRscSharedFieldValueTestSecond_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscSharedFieldValueTestSecond_user",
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
  (node/*:: as any*/).hash = "cb33ecfd5c20bdbc4bc87e0a14acb5f2";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscSharedFieldValueTestSecond_user$fragmentType,
  RelayRscSharedFieldValueTestSecond_user$data,
>*/);
