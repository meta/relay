/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5da2ce14797a0bd996b47fc909d68bff>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { serverQueryPartialTestDeferred_query$fragmentType } from "./serverQueryPartialTestDeferred_query.graphql";
import type { serverQueryPartialTestName_query$fragmentType } from "./serverQueryPartialTestName_query.graphql";
export type serverQueryPartialTestDeduplicatedDeferQuery$variables = {};
export type serverQueryPartialTestDeduplicatedDeferQuery$data = {
  readonly $serverFragment: true,
  readonly client: {
    readonly $fragmentSpreads: serverQueryPartialTestDeferred_query$fragmentType,
  },
  readonly $fragmentSpreads: serverQueryPartialTestName_query$fragmentType,
};
export type serverQueryPartialTestDeduplicatedDeferQuery = {
  readonly $serverOperation: true,
  response: serverQueryPartialTestDeduplicatedDeferQuery$data,
  variables: serverQueryPartialTestDeduplicatedDeferQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "serverQueryPartialTestDeduplicatedDeferQuery",
    "selections": [
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "serverQueryPartialTestName_query"
      },
      {
        "fragment": {
          "kind": "InlineFragment",
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "serverQueryPartialTestDeferred_query"
            }
          ],
          "type": "Query",
          "abstractKey": null
        },
        "kind": "AliasedInlineFragmentSpread",
        "name": "client"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "serverQueryPartialTestDeduplicatedDeferQuery",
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
        "storageKey": null
      },
      {
        "fragment": require('./serverQueryPartialTestDeferred_query$normalization.graphql'),
        "kind": "FragmentSpread"
      }
    ]
  },
  "params": {
    "cacheID": "9fa67a2fd6867c8b6ebf581ca27239ec",
    "id": null,
    "metadata": {},
    "name": "serverQueryPartialTestDeduplicatedDeferQuery",
    "operationKind": "query",
    "text": "query serverQueryPartialTestDeduplicatedDeferQuery {\n  ...serverQueryPartialTestName_query\n  ...serverQueryPartialTestDeferred_query\n}\n\nfragment serverQueryPartialTestDeferredName_user on User {\n  name\n}\n\nfragment serverQueryPartialTestDeferred_query on Query {\n  me {\n    ...serverQueryPartialTestDeferredName_user @defer(label: \"serverQueryPartialTestDeferred_query$defer$name\")\n    id\n  }\n}\n\nfragment serverQueryPartialTestName_query on Query {\n  me {\n    name\n    id\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./serverQueryPartialTestDeferred_query$normalization.graphql'),
        "fragment": require('./serverQueryPartialTestDeferred_query.graphql')
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "5b862a2240d7ea604b1c131e385b6cfa";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryPartialTestDeduplicatedDeferQuery$variables,
  serverQueryPartialTestDeduplicatedDeferQuery$data,
>*/);
