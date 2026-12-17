/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<d94b29a49ebbf07ccba7c56aa9951900>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ReaderFragment, RefetchableFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$fragmentType: FragmentType;
import type { ClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$variables } from "./ClientEdgeQuery_UserReadsClientEdgeResolver_client_edge.graphql";
export type RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$data = {
  readonly id: string,
  readonly name: ?string,
  readonly $fragmentType: RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$fragmentType,
};
export type RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$key = {
  readonly $data?: RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$data,
  readonly $fragmentSpreads: RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$fragmentType,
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
      "operation": require('./ClientEdgeQuery_UserReadsClientEdgeResolver_client_edge.graphql'),
      "identifierInfo": {
        "identifierField": "id",
        "identifierQueryVariableName": "id"
      }
    }
  },
  "name": "RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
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
  (node/*:: as any*/).hash = "e516986653910442a460b9755999c3e5";
}

module.exports = ((node/*:: as any*/)/*:: as RefetchableFragment<
  RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$fragmentType,
  RefetchableClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$data,
  ClientEdgeQuery_UserReadsClientEdgeResolver_client_edge$variables,
>*/);
