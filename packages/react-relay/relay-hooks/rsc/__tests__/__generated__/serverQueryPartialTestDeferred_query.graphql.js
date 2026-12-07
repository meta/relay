/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<393a683d9749de18a97b38b5578d1f12>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { serverQueryPartialTestDeferredName_user$fragmentType } from "./serverQueryPartialTestDeferredName_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestDeferred_query$fragmentType: FragmentType;
export type serverQueryPartialTestDeferred_query$data = {
  readonly me: ?{
    readonly $fragmentSpreads: serverQueryPartialTestDeferredName_user$fragmentType,
  },
  readonly $fragmentType: serverQueryPartialTestDeferred_query$fragmentType,
};
export type serverQueryPartialTestDeferred_query$key = {
  readonly $data?: serverQueryPartialTestDeferred_query$data,
  readonly $fragmentSpreads: serverQueryPartialTestDeferred_query$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestDeferred_query",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "me",
      "plural": false,
      "selections": [
        {
          "kind": "Defer",
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "serverQueryPartialTestDeferredName_user"
            }
          ]
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Query",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "afe1f2368b6b7abae47ce1e3b6ca30e3";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestDeferred_query$fragmentType,
  serverQueryPartialTestDeferred_query$data,
>*/);
