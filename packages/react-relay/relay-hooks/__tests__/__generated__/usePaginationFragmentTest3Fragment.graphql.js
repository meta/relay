/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<ea09db73fee5dffbf06553fcb73a3e06>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ReaderFragment, RefetchableFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type usePaginationFragmentTest3Fragment$fragmentType: FragmentType;
import type { usePaginationFragmentTest3FragmentRefetchQuery$variables } from "./usePaginationFragmentTest3FragmentRefetchQuery.graphql";
export type usePaginationFragmentTest3Fragment$data = {
  readonly id: string,
  readonly $fragmentType: usePaginationFragmentTest3Fragment$fragmentType,
};
export type usePaginationFragmentTest3Fragment$key = {
  readonly $data?: usePaginationFragmentTest3Fragment$data,
  readonly $fragmentSpreads: usePaginationFragmentTest3Fragment$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "refetch": {
      "connection": null,
      "fragmentPathInResult": [
        "node"
      ],
      "operation": require('./usePaginationFragmentTest3FragmentRefetchQuery.graphql'),
      "identifierInfo": {
        "identifierField": "id",
        "identifierQueryVariableName": "id"
      }
    }
  },
  "name": "usePaginationFragmentTest3Fragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b7e65e1c3646e22d52de26d24bb8c2a9";
}

module.exports = ((node/*:: as any*/)/*:: as RefetchableFragment<
  usePaginationFragmentTest3Fragment$fragmentType,
  usePaginationFragmentTest3Fragment$data,
  usePaginationFragmentTest3FragmentRefetchQuery$variables,
>*/);
