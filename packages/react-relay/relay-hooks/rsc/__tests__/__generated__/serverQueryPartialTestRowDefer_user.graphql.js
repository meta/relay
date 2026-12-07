/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2faa70b89377562f6b56cbe69c645ab3>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { serverQueryPartialTestRowDeferName_actor$fragmentType } from "./serverQueryPartialTestRowDeferName_actor.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestRowDefer_user$fragmentType: FragmentType;
export type serverQueryPartialTestRowDefer_user$data = {
  readonly actors: ?ReadonlyArray<?{
    readonly $fragmentSpreads: serverQueryPartialTestRowDeferName_actor$fragmentType,
  }>,
  readonly $fragmentType: serverQueryPartialTestRowDefer_user$fragmentType,
};
export type serverQueryPartialTestRowDefer_user$key = {
  readonly $data?: serverQueryPartialTestRowDefer_user$data,
  readonly $fragmentSpreads: serverQueryPartialTestRowDefer_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestRowDefer_user",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "actors",
      "plural": true,
      "selections": [
        {
          "kind": "Defer",
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "serverQueryPartialTestRowDeferName_actor"
            }
          ]
        }
      ],
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "9876b3e8a8c3406c539d9bfb0eb509ff";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestRowDefer_user$fragmentType,
  serverQueryPartialTestRowDefer_user$data,
>*/);
