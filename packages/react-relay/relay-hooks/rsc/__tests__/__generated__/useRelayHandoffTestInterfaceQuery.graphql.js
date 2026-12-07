/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<b330e9086be358b97698e326098c33a1>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { useRelayHandoffTestInterface_node$fragmentType } from "./useRelayHandoffTestInterface_node.graphql";
export type useRelayHandoffTestInterfaceQuery$variables = {};
export type useRelayHandoffTestInterfaceQuery$data = {
  readonly node: ?{
    readonly client: {
      readonly $fragmentSpreads: useRelayHandoffTestInterface_node$fragmentType,
    },
  },
};
export type useRelayHandoffTestInterfaceQuery = {
  readonly $serverOperation: true,
  response: useRelayHandoffTestInterfaceQuery$data,
  variables: useRelayHandoffTestInterfaceQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "4"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useRelayHandoffTestInterfaceQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "useRelayHandoffTestInterface_node"
                }
              ],
              "type": "Node",
              "abstractKey": "__isNode"
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "client"
          }
        ],
        "storageKey": "node(id:\"4\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useRelayHandoffTestInterfaceQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          {
            "kind": "TypeDiscriminator",
            "abstractKey": "__isNode"
          },
          {
            "fragment": require('./useRelayHandoffTestInterface_node$normalization.graphql'),
            "kind": "FragmentSpread"
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "node(id:\"4\")"
      }
    ]
  },
  "params": {
    "cacheID": "2b3ec84e16683ad9a68884d67f8d4675",
    "id": null,
    "metadata": {},
    "name": "useRelayHandoffTestInterfaceQuery",
    "operationKind": "query",
    "text": "query useRelayHandoffTestInterfaceQuery {\n  node(id: \"4\") {\n    __typename\n    ...useRelayHandoffTestInterface_node\n    id\n  }\n}\n\nfragment useRelayHandoffTestInterface_node on Node {\n  __isNode: __typename\n  ... on User {\n    name\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./useRelayHandoffTestInterface_node$normalization.graphql'),
        "fragment": require('./useRelayHandoffTestInterface_node.graphql')
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "0561490c0c8d8890619568e671699bf8";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  useRelayHandoffTestInterfaceQuery$variables,
  useRelayHandoffTestInterfaceQuery$data,
>*/);
