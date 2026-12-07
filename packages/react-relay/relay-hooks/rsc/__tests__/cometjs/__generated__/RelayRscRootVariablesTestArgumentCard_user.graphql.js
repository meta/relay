/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<09c7bfcca74c124715acb1a5a2c6957d>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootVariablesTestArgumentCard_user$fragmentType: FragmentType;
export type RelayRscRootVariablesTestArgumentCard_user$data = {
  readonly global: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootVariablesTestArgumentCard_user$fragmentType,
};
export type RelayRscRootVariablesTestArgumentCard_user$key = {
  readonly $data?: RelayRscRootVariablesTestArgumentCard_user$data,
  readonly $fragmentSpreads: RelayRscRootVariablesTestArgumentCard_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [
    {
      "kind": "RootArgument",
      "name": "scale"
    }
  ],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscRootVariablesTestArgumentCard_user",
  "selections": [
    {
      "alias": "global",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "scale"
        }
      ],
      "concreteType": "Image",
      "kind": "LinkedField",
      "name": "profilePicture",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "uri",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "c49493a7f1d43c9b4eae51a61cdf99a1";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootVariablesTestArgumentCard_user$fragmentType,
  RelayRscRootVariablesTestArgumentCard_user$data,
>*/);
