/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a8c9016ca71bedbe9885b3881fe7be66>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { serverQueryPartialTestRow_user$fragmentType } from "./serverQueryPartialTestRow_user.graphql";
export type serverQueryPartialTestRowsQuery$variables = {};
export type serverQueryPartialTestRowsQuery$data = {
  readonly me: ?{
    readonly hometown: ?{
      readonly name: ?string,
    },
    readonly row: {
      readonly $fragmentSpreads: serverQueryPartialTestRow_user$fragmentType,
    },
  },
  readonly node: ?{
    readonly row?: ?{
      readonly $fragmentSpreads: serverQueryPartialTestRow_user$fragmentType,
    },
  },
};
export type serverQueryPartialTestRowsQuery = {
  readonly $serverOperation: true,
  response: serverQueryPartialTestRowsQuery$data,
  variables: serverQueryPartialTestRowsQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v1 = {
  "fragment": {
    "kind": "InlineFragment",
    "selections": [
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "serverQueryPartialTestRow_user"
      }
    ],
    "type": "User",
    "abstractKey": null
  },
  "kind": "AliasedInlineFragmentSpread",
  "name": "row"
},
v2 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "5"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "fragment": require('./serverQueryPartialTestRow_user$normalization.graphql'),
  "kind": "FragmentSpread"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "serverQueryPartialTestRowsQuery",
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
            "concreteType": "Page",
            "kind": "LinkedField",
            "name": "hometown",
            "plural": false,
            "selections": [
              (v0/*:: as any*/)
            ],
            "storageKey": null
          },
          (v1/*:: as any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v2/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "kind": "InlineFragment",
            "selections": [
              (v1/*:: as any*/)
            ],
            "type": "User",
            "abstractKey": null
          }
        ],
        "storageKey": "node(id:\"5\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "serverQueryPartialTestRowsQuery",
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
            "concreteType": "Page",
            "kind": "LinkedField",
            "name": "hometown",
            "plural": false,
            "selections": [
              (v0/*:: as any*/),
              (v3/*:: as any*/)
            ],
            "storageKey": null
          },
          (v4/*:: as any*/),
          (v3/*:: as any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v2/*:: as any*/),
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
            "kind": "InlineFragment",
            "selections": [
              (v4/*:: as any*/)
            ],
            "type": "User",
            "abstractKey": null
          },
          (v3/*:: as any*/)
        ],
        "storageKey": "node(id:\"5\")"
      }
    ]
  },
  "params": {
    "cacheID": "1e3ffa6bcedecd15e74e69ef1b8f4703",
    "id": null,
    "metadata": {},
    "name": "serverQueryPartialTestRowsQuery",
    "operationKind": "query",
    "text": "query serverQueryPartialTestRowsQuery {\n  me {\n    hometown {\n      name\n      id\n    }\n    ...serverQueryPartialTestRow_user\n    id\n  }\n  node(id: \"5\") {\n    __typename\n    ... on User {\n      ...serverQueryPartialTestRow_user\n    }\n    id\n  }\n}\n\nfragment serverQueryPartialTestHometown_page on Page {\n  name\n}\n\nfragment serverQueryPartialTestRow_user on User {\n  hometown {\n    ...serverQueryPartialTestHometown_page @defer(label: \"serverQueryPartialTestRow_user$defer$hometown\")\n    id\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./serverQueryPartialTestRow_user$normalization.graphql'),
        "fragment": require('./serverQueryPartialTestRow_user.graphql')
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "ace4013a450b050af254ad99b6766227";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryPartialTestRowsQuery$variables,
  serverQueryPartialTestRowsQuery$data,
>*/);
