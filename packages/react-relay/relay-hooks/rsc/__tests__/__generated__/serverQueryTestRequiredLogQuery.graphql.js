/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<563cbb656f2308614ebe605a1fb12aa2>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { serverQueryTestClient_user$fragmentType } from "./serverQueryTestClient_user.graphql";
export type serverQueryTestRequiredLogQuery$variables = {};
export type serverQueryTestRequiredLogQuery$data = {
  readonly me: ?{
    readonly client: {
      readonly $fragmentSpreads: serverQueryTestClient_user$fragmentType,
    },
    readonly lastName: string,
  },
};
export type serverQueryTestRequiredLogQuery = {
  readonly $serverOperation: true,
  response: serverQueryTestRequiredLogQuery$data,
  variables: serverQueryTestRequiredLogQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "lastName",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "serverQueryTestRequiredLogQuery",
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
            "kind": "RequiredField",
            "field": (v0/*:: as any*/),
            "action": "LOG"
          },
          {
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "serverQueryTestClient_user"
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "client"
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
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "serverQueryTestRequiredLogQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          {
            "fragment": require('./serverQueryTestClient_user$normalization.graphql'),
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
    "cacheID": "e8039b13333ca0d502cdb3d44103a5a8",
    "id": null,
    "metadata": {},
    "name": "serverQueryTestRequiredLogQuery",
    "operationKind": "query",
    "text": "query serverQueryTestRequiredLogQuery {\n  me {\n    lastName\n    ...serverQueryTestClient_user\n    id\n  }\n}\n\nfragment serverQueryTestClient_user on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./serverQueryTestClient_user$normalization.graphql'),
        "fragment": require('./serverQueryTestClient_user.graphql')
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "b8d0da48c20b4ccac14525086932ae89";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryTestRequiredLogQuery$variables,
  serverQueryTestRequiredLogQuery$data,
>*/);
