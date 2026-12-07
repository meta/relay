/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<ed07db71807411420b9a995dd4d5c06c>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { useRelayHandoffTestAbstract_user$fragmentType } from "./useRelayHandoffTestAbstract_user.graphql";
export type useRelayHandoffTestAbstractQuery$variables = {};
export type useRelayHandoffTestAbstractQuery$data = {
  readonly me: ?{
    readonly client: {
      readonly $fragmentSpreads: useRelayHandoffTestAbstract_user$fragmentType,
    },
  },
};
export type useRelayHandoffTestAbstractQuery = {
  readonly $serverOperation: true,
  response: useRelayHandoffTestAbstractQuery$data,
  variables: useRelayHandoffTestAbstractQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useRelayHandoffTestAbstractQuery",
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
                  "name": "useRelayHandoffTestAbstract_user"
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
    "name": "useRelayHandoffTestAbstractQuery",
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
            "fragment": require('./useRelayHandoffTestAbstract_user$normalization.graphql'),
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
    "cacheID": "5d05948608a9c6c66232f51877b4147b",
    "id": null,
    "metadata": {},
    "name": "useRelayHandoffTestAbstractQuery",
    "operationKind": "query",
    "text": "query useRelayHandoffTestAbstractQuery {\n  me {\n    ...useRelayHandoffTestAbstract_user\n    id\n  }\n}\n\nfragment useRelayHandoffTestAbstract_user on User {\n  nameRenderer {\n    __typename\n    ... on UserNameRenderable {\n      __isUserNameRenderable: __typename\n      name\n    }\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./useRelayHandoffTestAbstract_user$normalization.graphql'),
        "fragment": require('./useRelayHandoffTestAbstract_user.graphql')
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "e97e293ee589b37347ca1a813a43efed";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  useRelayHandoffTestAbstractQuery$variables,
  useRelayHandoffTestAbstractQuery$data,
>*/);
