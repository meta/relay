/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<ceef4426374cbfba3d8c2a8c6ea0fd2d>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { serverQueryPartialTestNestedDeferName_user$fragmentType } from "./serverQueryPartialTestNestedDeferName_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestNestedDefer_user$fragmentType: FragmentType;
export type serverQueryPartialTestNestedDefer_user$data = {
  readonly $fragmentSpreads: serverQueryPartialTestNestedDeferName_user$fragmentType,
  readonly $fragmentType: serverQueryPartialTestNestedDefer_user$fragmentType,
};
export type serverQueryPartialTestNestedDefer_user$key = {
  readonly $data?: serverQueryPartialTestNestedDefer_user$data,
  readonly $fragmentSpreads: serverQueryPartialTestNestedDefer_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestNestedDefer_user",
  "selections": [
    {
      "kind": "Defer",
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "serverQueryPartialTestNestedDeferName_user"
        }
      ]
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "26f051b0ee689924f436f035389fde18";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestNestedDefer_user$fragmentType,
  serverQueryPartialTestNestedDefer_user$data,
>*/);
