/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<1b26f9b2f29f4bf94c13b121f46d3291>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ReaderFragment, RefetchableFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node$fragmentType: FragmentType;
import type { ClientEdgeQuery_ClientEdgesTest2Query_me__client_node$variables } from "./ClientEdgeQuery_ClientEdgesTest2Query_me__client_node.graphql";
export type RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node$data = {
  readonly id: string,
  readonly name?: ?string,
  readonly $fragmentType: RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node$fragmentType,
};
export type RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node$key = {
  readonly $data?: RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node$data,
  readonly $fragmentSpreads: RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node$fragmentType,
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
      "operation": require('./ClientEdgeQuery_ClientEdgesTest2Query_me__client_node.graphql'),
      "identifierInfo": {
        "identifierField": "id",
        "identifierQueryVariableName": "id"
      }
    }
  },
  "name": "RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node",
  "selections": [
    {
      "kind": "InlineFragment",
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "type": "User",
      "abstractKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    }
  ],
  "type": "Node",
  "abstractKey": "__isNode"
};

if (__DEV__) {
  (node/*:: as any*/).hash = "eba9115dcb295cf32d8aacc9a815da6b";
}

module.exports = ((node/*:: as any*/)/*:: as RefetchableFragment<
  RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node$fragmentType,
  RefetchableClientEdgeQuery_ClientEdgesTest2Query_me__client_node$data,
  ClientEdgeQuery_ClientEdgesTest2Query_me__client_node$variables,
>*/);
