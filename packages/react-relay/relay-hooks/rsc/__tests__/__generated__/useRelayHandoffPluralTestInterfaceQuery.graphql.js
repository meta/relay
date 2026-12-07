/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<8e8a38101b8cee57d13e5de9b8758e6b>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { useRelayHandoffPluralTestInterface_nodes$fragmentType } from "./useRelayHandoffPluralTestInterface_nodes.graphql";
export type useRelayHandoffPluralTestInterfaceQuery$variables = {
  ids?: ?ReadonlyArray<string>,
};
export type useRelayHandoffPluralTestInterfaceQuery$data = {
  readonly nodes: ?ReadonlyArray<?{
    readonly $fragmentSpreads: useRelayHandoffPluralTestInterface_nodes$fragmentType,
  }>,
};
export type useRelayHandoffPluralTestInterfaceQuery = {
  readonly $serverOperation: true,
  response: useRelayHandoffPluralTestInterfaceQuery$data,
  variables: useRelayHandoffPluralTestInterfaceQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "ids",
    "variableName": "ids"
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useRelayHandoffPluralTestInterfaceQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "useRelayHandoffPluralTestInterface_nodes"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "useRelayHandoffPluralTestInterfaceQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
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
            "fragment": require('./useRelayHandoffPluralTestInterface_nodes$normalization.graphql'),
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "8221847f1e0152aa3a1a05efce9bcdf5",
    "id": null,
    "metadata": {},
    "name": "useRelayHandoffPluralTestInterfaceQuery",
    "operationKind": "query",
    "text": "query useRelayHandoffPluralTestInterfaceQuery(\n  $ids: [ID!]\n) {\n  nodes(ids: $ids) {\n    __typename\n    ...useRelayHandoffPluralTestInterface_nodes\n    id\n  }\n}\n\nfragment useRelayHandoffPluralTestInterface_nodes on Node {\n  __isNode: __typename\n  ... on User {\n    name\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./useRelayHandoffPluralTestInterface_nodes$normalization.graphql'),
        "fragment": require('./useRelayHandoffPluralTestInterface_nodes.graphql')
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "e4331bc527595ade3f2103f8e7d2e11c";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  useRelayHandoffPluralTestInterfaceQuery$variables,
  useRelayHandoffPluralTestInterfaceQuery$data,
>*/);
