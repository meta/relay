/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5872d216032eee9e1c84a763a6505d06>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { serverQueryPartialTestStream_query$fragmentType } from "./serverQueryPartialTestStream_query.graphql";
export type serverQueryPartialTestSpreadStreamQuery$variables = {};
export type serverQueryPartialTestSpreadStreamQuery$data = {
  readonly client: {
    readonly $fragmentSpreads: serverQueryPartialTestStream_query$fragmentType,
  },
};
export type serverQueryPartialTestSpreadStreamQuery = {
  readonly $serverOperation: true,
  response: serverQueryPartialTestSpreadStreamQuery$data,
  variables: serverQueryPartialTestSpreadStreamQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "serverQueryPartialTestSpreadStreamQuery",
    "selections": [
      {
        "fragment": {
          "kind": "InlineFragment",
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "serverQueryPartialTestStream_query"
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
    "name": "serverQueryPartialTestSpreadStreamQuery",
    "selections": [
      {
        "fragment": require('./serverQueryPartialTestStream_query$normalization.graphql'),
        "kind": "FragmentSpread"
      }
    ]
  },
  "params": {
    "cacheID": "1338695bd1ac4488a2e9697f529a91c7",
    "id": null,
    "metadata": {},
    "name": "serverQueryPartialTestSpreadStreamQuery",
    "operationKind": "query",
    "text": "query serverQueryPartialTestSpreadStreamQuery {\n  ...serverQueryPartialTestStream_query\n}\n\nfragment serverQueryPartialTestStream_query on Query {\n  me {\n    friends(first: 10) {\n      edges @stream(label: \"serverQueryPartialTestStream_query$stream$edges\", initial_count: 1) {\n        node {\n          name\n          id\n        }\n      }\n    }\n    id\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./serverQueryPartialTestStream_query$normalization.graphql'),
        "fragment": require('./serverQueryPartialTestStream_query.graphql')
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "20061c294ff21731bff5561e12b24431";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryPartialTestSpreadStreamQuery$variables,
  serverQueryPartialTestSpreadStreamQuery$data,
>*/);
