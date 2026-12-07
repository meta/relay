/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<ad368cdad7fe71ba811a480d04e941a7>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useFragmentWakeOnCompleteDataTest_user$fragmentType: FragmentType;
export type useFragmentWakeOnCompleteDataTest_user$data = {
  readonly name: ?string,
  readonly username: ?string,
  readonly $fragmentType: useFragmentWakeOnCompleteDataTest_user$fragmentType,
};
export type useFragmentWakeOnCompleteDataTest_user$key = {
  readonly $data?: useFragmentWakeOnCompleteDataTest_user$data,
  readonly $fragmentSpreads: useFragmentWakeOnCompleteDataTest_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useFragmentWakeOnCompleteDataTest_user",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "username",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "029f83379b46f674139df584e769fbbc";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useFragmentWakeOnCompleteDataTest_user$fragmentType,
  useFragmentWakeOnCompleteDataTest_user$data,
>*/);
