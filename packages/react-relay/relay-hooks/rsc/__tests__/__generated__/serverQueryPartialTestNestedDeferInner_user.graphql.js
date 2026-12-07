/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<00003c740c0906aa2a10035977dcd083>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestNestedDeferInner_user$fragmentType: FragmentType;
export type serverQueryPartialTestNestedDeferInner_user$data = {
  readonly name: ?string,
  readonly $fragmentType: serverQueryPartialTestNestedDeferInner_user$fragmentType,
};
export type serverQueryPartialTestNestedDeferInner_user$key = {
  readonly $data?: serverQueryPartialTestNestedDeferInner_user$data,
  readonly $fragmentSpreads: serverQueryPartialTestNestedDeferInner_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestNestedDeferInner_user",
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
  (node/*:: as any*/).hash = "b414ffe3041625eef6d34f156665c370";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestNestedDeferInner_user$fragmentType,
  serverQueryPartialTestNestedDeferInner_user$data,
>*/);
