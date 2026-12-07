/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2830cc6bbe3469da15604bccdd3dd4d5>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { useRelayHandoffPluralTestDeferred_users$fragmentType } from "./useRelayHandoffPluralTestDeferred_users.graphql";
export type useRelayHandoffPluralTestDeferQuery$variables = {
  ids?: ?ReadonlyArray<string>,
};
export type useRelayHandoffPluralTestDeferQuery$data = {
  readonly nodes: ?ReadonlyArray<?{
    readonly $fragmentSpreads: useRelayHandoffPluralTestDeferred_users$fragmentType,
  }>,
};
export type useRelayHandoffPluralTestDeferQuery = {
  readonly $serverOperation: true,
  response: useRelayHandoffPluralTestDeferQuery$data,
  variables: useRelayHandoffPluralTestDeferQuery$variables,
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
    "name": "useRelayHandoffPluralTestDeferQuery",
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
            "name": "useRelayHandoffPluralTestDeferred_users"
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
    "name": "useRelayHandoffPluralTestDeferQuery",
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
            "kind": "InlineFragment",
            "selections": [
              {
                "fragment": require('./useRelayHandoffPluralTestDeferred_users$normalization.graphql'),
                "kind": "FragmentSpread"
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "97db6bcc406b97aa8dcf2f44c247b55c",
    "id": null,
    "metadata": {},
    "name": "useRelayHandoffPluralTestDeferQuery",
    "operationKind": "query",
    "text": "query useRelayHandoffPluralTestDeferQuery(\n  $ids: [ID!]\n) {\n  nodes(ids: $ids) {\n    __typename\n    ...useRelayHandoffPluralTestDeferred_users\n    id\n  }\n}\n\nfragment useRelayHandoffPluralTestDeferred_users on User {\n  name\n  ...useRelayHandoffPluralTestLastNames_users @defer(label: \"useRelayHandoffPluralTestDeferred_users$defer$lastName\")\n}\n\nfragment useRelayHandoffPluralTestLastNames_users on User {\n  lastName\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./useRelayHandoffPluralTestDeferred_users$normalization.graphql'),
        "fragment": require('./useRelayHandoffPluralTestDeferred_users.graphql')
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "e0c4fe101f86488372ada7e6c83601ff";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  useRelayHandoffPluralTestDeferQuery$variables,
  useRelayHandoffPluralTestDeferQuery$data,
>*/);
