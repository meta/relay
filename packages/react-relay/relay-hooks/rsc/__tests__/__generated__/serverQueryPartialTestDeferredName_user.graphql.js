/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5f911c346e06b1150202758acfacacc0>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestDeferredName_user$fragmentType: FragmentType;
export type serverQueryPartialTestDeferredName_user$data = {
  readonly name: ?string,
  readonly $fragmentType: serverQueryPartialTestDeferredName_user$fragmentType,
};
export type serverQueryPartialTestDeferredName_user$key = {
  readonly $data?: serverQueryPartialTestDeferredName_user$data,
  readonly $fragmentSpreads: serverQueryPartialTestDeferredName_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestDeferredName_user",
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
  (node/*:: as any*/).hash = "4d5db8e674fa1f5879749e5c9178acac";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestDeferredName_user$fragmentType,
  serverQueryPartialTestDeferredName_user$data,
>*/);
