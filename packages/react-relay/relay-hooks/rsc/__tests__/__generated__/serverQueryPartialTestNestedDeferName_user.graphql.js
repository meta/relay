/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<ed6fddb0199d5072b46dbfeab80a5e21>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { serverQueryPartialTestNestedDeferInner_user$fragmentType } from "./serverQueryPartialTestNestedDeferInner_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestNestedDeferName_user$fragmentType: FragmentType;
export type serverQueryPartialTestNestedDeferName_user$data = {
  readonly name: ?string,
  readonly $fragmentSpreads: serverQueryPartialTestNestedDeferInner_user$fragmentType,
  readonly $fragmentType: serverQueryPartialTestNestedDeferName_user$fragmentType,
};
export type serverQueryPartialTestNestedDeferName_user$key = {
  readonly $data?: serverQueryPartialTestNestedDeferName_user$data,
  readonly $fragmentSpreads: serverQueryPartialTestNestedDeferName_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestNestedDeferName_user",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "kind": "Defer",
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "serverQueryPartialTestNestedDeferInner_user"
        }
      ]
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "9bdd048f5927739906e2e97926555568";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestNestedDeferName_user$fragmentType,
  serverQueryPartialTestNestedDeferName_user$data,
>*/);
