/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<31585eb8bd2897f5767a911f2e143e4b>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { serverQueryPartialTestRowDefer_user$fragmentType } from "./serverQueryPartialTestRowDefer_user.graphql";
export type serverQueryPartialTestRowDeferQuery$variables = {};
export type serverQueryPartialTestRowDeferQuery$data = {
  readonly me: ?{
    readonly client: {
      readonly $fragmentSpreads: serverQueryPartialTestRowDefer_user$fragmentType,
    },
  },
};
export type serverQueryPartialTestRowDeferQuery = {
  readonly $serverOperation: true,
  response: serverQueryPartialTestRowDeferQuery$data,
  variables: serverQueryPartialTestRowDeferQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "serverQueryPartialTestRowDeferQuery",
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
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "serverQueryPartialTestRowDefer_user"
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
    "name": "serverQueryPartialTestRowDeferQuery",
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
            "fragment": require('./serverQueryPartialTestRowDefer_user$normalization.graphql'),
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
    "cacheID": "0b2f0406155386b1b43ef9ef599a8067",
    "id": null,
    "metadata": {},
    "name": "serverQueryPartialTestRowDeferQuery",
    "operationKind": "query",
    "text": "query serverQueryPartialTestRowDeferQuery {\n  me {\n    ...serverQueryPartialTestRowDefer_user\n    id\n  }\n}\n\nfragment serverQueryPartialTestRowDeferName_actor on Actor {\n  __isActor: __typename\n  name\n}\n\nfragment serverQueryPartialTestRowDefer_user on User {\n  actors {\n    __typename\n    ...serverQueryPartialTestRowDeferName_actor @defer(label: \"serverQueryPartialTestRowDefer_user$defer$row\")\n    id\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./serverQueryPartialTestRowDefer_user$normalization.graphql'),
        "fragment": require('./serverQueryPartialTestRowDefer_user.graphql')
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "2e1591ef386e84f05968ef5ef28e77f2";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryPartialTestRowDeferQuery$variables,
  serverQueryPartialTestRowDeferQuery$data,
>*/);
