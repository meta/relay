/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<3135400581829657d69d860574c4c8bc>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialValuesTest_query$fragmentType: FragmentType;
export type serverQueryPartialValuesTest_query$data = {
  readonly me: ?{
    readonly value: ?string,
  },
  readonly $fragmentType: serverQueryPartialValuesTest_query$fragmentType,
};
export type serverQueryPartialValuesTest_query$key = {
  readonly $data?: serverQueryPartialValuesTest_query$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: serverQueryPartialValuesTest_query$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "serverQueryPartialValuesTest_query",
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
          "alias": "value",
          "args": null,
          "kind": "ScalarField",
          "name": "serverValue$af96938a163b0bff",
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
  (node/*:: as any*/).hash = "2b9ffdd8e289ed3c9e32d26ff4418b68";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialValuesTest_query$fragmentType,
  serverQueryPartialValuesTest_query$data,
>*/);
