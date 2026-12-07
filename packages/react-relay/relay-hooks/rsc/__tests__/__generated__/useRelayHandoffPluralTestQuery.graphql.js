/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<d71908cf4b853f18c29fe73c7ba5d7ab>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { useRelayHandoffPluralTestNames_nodes$fragmentType } from "./useRelayHandoffPluralTestNames_nodes.graphql";
export type useRelayHandoffPluralTestQuery$variables = {
  ids?: ?ReadonlyArray<string>,
};
export type useRelayHandoffPluralTestQuery$data = {
  readonly large: ?ReadonlyArray<?{
    readonly $fragmentSpreads: useRelayHandoffPluralTestNames_nodes$fragmentType,
  }>,
  readonly small: ?ReadonlyArray<?{
    readonly $fragmentSpreads: useRelayHandoffPluralTestNames_nodes$fragmentType,
  }>,
};
export type useRelayHandoffPluralTestQuery = {
  readonly $serverOperation: true,
  response: useRelayHandoffPluralTestQuery$data,
  variables: useRelayHandoffPluralTestQuery$variables,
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
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useRelayHandoffPluralTestQuery",
    "selections": [
      {
        "alias": "small",
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "args": [
              {
                "kind": "Literal",
                "name": "size",
                "value": 32
              }
            ],
            "kind": "FragmentSpread",
            "name": "useRelayHandoffPluralTestNames_nodes"
          }
        ],
        "storageKey": null
      },
      {
        "alias": "large",
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "args": [
              {
                "kind": "Literal",
                "name": "size",
                "value": 64
              }
            ],
            "kind": "FragmentSpread",
            "name": "useRelayHandoffPluralTestNames_nodes"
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
    "name": "useRelayHandoffPluralTestQuery",
    "selections": [
      {
        "alias": "small",
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          (v2/*:: as any*/),
          {
            "kind": "InlineFragment",
            "selections": [
              {
                "args": [
                  {
                    "kind": "Literal",
                    "name": "useRelayHandoffPluralTestNames_nodes$size",
                    "value": 32
                  }
                ],
                "fragment": require('./useRelayHandoffPluralTestNames_nodes$normalization.graphql'),
                "kind": "FragmentSpread"
              }
            ],
            "type": "User",
            "abstractKey": null
          },
          (v3/*:: as any*/)
        ],
        "storageKey": null
      },
      {
        "alias": "large",
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          (v2/*:: as any*/),
          {
            "kind": "InlineFragment",
            "selections": [
              {
                "args": [
                  {
                    "kind": "Literal",
                    "name": "useRelayHandoffPluralTestNames_nodes$size",
                    "value": 64
                  }
                ],
                "fragment": require('./useRelayHandoffPluralTestNames_nodes$normalization.graphql'),
                "kind": "FragmentSpread"
              }
            ],
            "type": "User",
            "abstractKey": null
          },
          (v3/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "37e51704a60ad6c4a7780c8f512a1caa",
    "id": null,
    "metadata": {},
    "name": "useRelayHandoffPluralTestQuery",
    "operationKind": "query",
    "text": "query useRelayHandoffPluralTestQuery(\n  $ids: [ID!]\n) {\n  small: nodes(ids: $ids) {\n    __typename\n    ...useRelayHandoffPluralTestNames_nodes_3nSeC4\n    id\n  }\n  large: nodes(ids: $ids) {\n    __typename\n    ...useRelayHandoffPluralTestNames_nodes_2NgS5p\n    id\n  }\n}\n\nfragment useRelayHandoffPluralTestNames_nodes_2NgS5p on User {\n  name\n  profilePicture(size: 64) {\n    uri\n  }\n}\n\nfragment useRelayHandoffPluralTestNames_nodes_3nSeC4 on User {\n  name\n  profilePicture(size: 32) {\n    uri\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./useRelayHandoffPluralTestNames_nodes$normalization.graphql'),
        "fragment": require('./useRelayHandoffPluralTestNames_nodes.graphql')
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "aff309fa9dccfe5baf77c030d781a989";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  useRelayHandoffPluralTestQuery$variables,
  useRelayHandoffPluralTestQuery$data,
>*/);
