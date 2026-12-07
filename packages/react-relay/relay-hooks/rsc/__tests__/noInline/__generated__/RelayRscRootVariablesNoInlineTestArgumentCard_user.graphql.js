/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c309f123471f06e4d1263318576daf70>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootVariablesNoInlineTestArgumentCard_user$fragmentType: FragmentType;
export type RelayRscRootVariablesNoInlineTestArgumentCard_user$data = {
  readonly global: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootVariablesNoInlineTestArgumentCard_user$fragmentType,
};
export type RelayRscRootVariablesNoInlineTestArgumentCard_user$key = {
  readonly $data?: RelayRscRootVariablesNoInlineTestArgumentCard_user$data,
  readonly $fragmentSpreads: RelayRscRootVariablesNoInlineTestArgumentCard_user$fragmentType,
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
  "name": "RelayRscRootVariablesNoInlineTestArgumentCard_user",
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
  (node/*:: as any*/).hash = "73c32aedefd9d6845d7e28518f3262b5";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootVariablesNoInlineTestArgumentCard_user$fragmentType,
  RelayRscRootVariablesNoInlineTestArgumentCard_user$data,
>*/);
