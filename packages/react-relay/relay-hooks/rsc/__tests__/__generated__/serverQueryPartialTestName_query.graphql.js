/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<fc5a63c5cca92751f089f23cbaeacf5f>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestName_query$fragmentType: FragmentType;
export type serverQueryPartialTestName_query$data = {
  readonly me: ?{
    readonly name: ?string,
  },
  readonly $fragmentType: serverQueryPartialTestName_query$fragmentType,
};
export type serverQueryPartialTestName_query$key = {
  readonly $data?: serverQueryPartialTestName_query$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: serverQueryPartialTestName_query$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "serverQueryPartialTestName_query",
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
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Query",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "5f4a82b9c84d9573a02aa8d41ce49c60";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestName_query$fragmentType,
  serverQueryPartialTestName_query$data,
>*/);
