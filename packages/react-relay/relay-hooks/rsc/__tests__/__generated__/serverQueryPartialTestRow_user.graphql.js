/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<451a84e485bfe347bb72711d868043f9>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { serverQueryPartialTestHometown_page$fragmentType } from "./serverQueryPartialTestHometown_page.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestRow_user$fragmentType: FragmentType;
export type serverQueryPartialTestRow_user$data = {
  readonly hometown: ?{
    readonly $fragmentSpreads: serverQueryPartialTestHometown_page$fragmentType,
  },
  readonly $fragmentType: serverQueryPartialTestRow_user$fragmentType,
};
export type serverQueryPartialTestRow_user$key = {
  readonly $data?: serverQueryPartialTestRow_user$data,
  readonly $fragmentSpreads: serverQueryPartialTestRow_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestRow_user",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Page",
      "kind": "LinkedField",
      "name": "hometown",
      "plural": false,
      "selections": [
        {
          "kind": "Defer",
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "serverQueryPartialTestHometown_page"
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
  (node/*:: as any*/).hash = "1183a0c1cc38c20ec18632de89f8b5a7";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestRow_user$fragmentType,
  serverQueryPartialTestRow_user$data,
>*/);
