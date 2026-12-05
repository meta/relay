/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c490c994ab67593e4221b6af994f0ae8>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ReaderFragment, RefetchableFragment } from 'relay-runtime';
import type { RelayResolverMixedUnionFetchableTestFragment$fragmentType } from "./RelayResolverMixedUnionFetchableTestFragment.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$fragmentType: FragmentType;
import type { ClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$variables } from "./ClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle.graphql";
export type RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$data = {
  readonly fetch_id: string,
  readonly $fragmentSpreads: RelayResolverMixedUnionFetchableTestFragment$fragmentType,
  readonly $fragmentType: RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$fragmentType,
};
export type RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$key = {
  readonly $data?: RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$data,
  readonly $fragmentSpreads: RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$fragmentType,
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
        "fetch__NonNodeStory"
      ],
      "operation": require('./ClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle.graphql'),
      "identifierInfo": {
        "identifierField": "fetch_id",
        "identifierQueryVariableName": "id"
      }
    }
  },
  "name": "RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle",
  "selections": [
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "RelayResolverMixedUnionFetchableTestFragment"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "fetch_id",
      "storageKey": null
    }
  ],
  "type": "NonNodeStory",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "a717b5c1f859138cf15c0eb37ec8282a";
}

module.exports = ((node/*:: as any*/)/*:: as RefetchableFragment<
  RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$fragmentType,
  RefetchableClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$data,
  ClientEdgeQuery_RelayResolverMixedUnionFetchableTestInStoreQuery_mixed_vehicle$variables,
>*/);
