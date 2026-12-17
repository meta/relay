/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c3e9d1ce1acb03ca176f8822bd11298c>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ReaderFragment, RefetchableFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useBlockingPaginationFragmentTest4Fragment$fragmentType: FragmentType;
import type { useBlockingPaginationFragmentTest4FragmentRefetchQuery$variables } from "./useBlockingPaginationFragmentTest4FragmentRefetchQuery.graphql";
export type useBlockingPaginationFragmentTest4Fragment$data = {
  readonly id: string,
  readonly $fragmentType: useBlockingPaginationFragmentTest4Fragment$fragmentType,
};
export type useBlockingPaginationFragmentTest4Fragment$key = {
  readonly $data?: useBlockingPaginationFragmentTest4Fragment$data,
  readonly $fragmentSpreads: useBlockingPaginationFragmentTest4Fragment$fragmentType,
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
      "operation": require('./useBlockingPaginationFragmentTest4FragmentRefetchQuery.graphql'),
      "identifierInfo": {
        "identifierField": "id",
        "identifierQueryVariableName": "id"
      }
    }
  },
  "name": "useBlockingPaginationFragmentTest4Fragment",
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
  (node/*:: as any*/).hash = "43246af9f06d0dfe5df218b7d05f131c";
}

module.exports = ((node/*:: as any*/)/*:: as RefetchableFragment<
  useBlockingPaginationFragmentTest4Fragment$fragmentType,
  useBlockingPaginationFragmentTest4Fragment$data,
  useBlockingPaginationFragmentTest4FragmentRefetchQuery$variables,
>*/);
