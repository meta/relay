/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<8b3c4f406ede415233e8a976b5b6e50a>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @indirectDataDrivenDependency useRelayHandoffTestModuleStream_user.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"PlainUserNameRenderer.react","fragment":"useRelayHandoffTestModuleStreamName_name$normalization.graphql"}},"plural":false}

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { useRelayHandoffTestModuleStream_user$fragmentType } from "./useRelayHandoffTestModuleStream_user.graphql";
export type useRelayHandoffTestModuleStreamQuery$variables = {};
export type useRelayHandoffTestModuleStreamQuery$data = {
  readonly me: ?{
    readonly client: {
      readonly $fragmentSpreads: useRelayHandoffTestModuleStream_user$fragmentType,
    },
  },
};
export type useRelayHandoffTestModuleStreamQuery = {
  readonly $serverOperation: true,
  response: useRelayHandoffTestModuleStreamQuery$data,
  variables: useRelayHandoffTestModuleStreamQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useRelayHandoffTestModuleStreamQuery",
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
                  "name": "useRelayHandoffTestModuleStream_user"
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
    "name": "useRelayHandoffTestModuleStreamQuery",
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
            "fragment": require('./useRelayHandoffTestModuleStream_user$normalization.graphql'),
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
    "cacheID": "a03534a6d1b61299dd7273e07b9e4b89",
    "id": null,
    "metadata": {},
    "name": "useRelayHandoffTestModuleStreamQuery",
    "operationKind": "query",
    "text": "query useRelayHandoffTestModuleStreamQuery {\n  me {\n    ...useRelayHandoffTestModuleStream_user\n    id\n  }\n}\n\nfragment useRelayHandoffTestModuleStreamName_name on PlainUserNameRenderer {\n  user {\n    actors @stream(label: \"useRelayHandoffTestModuleStreamName_name$stream$actors\", initial_count: 1) {\n      __typename\n      name\n      id\n    }\n    id\n  }\n}\n\nfragment useRelayHandoffTestModuleStream_user on User {\n  nameRenderer(supported: [\"PlainUserNameRenderer\"]) {\n    __typename\n    ... on PlainUserNameRenderer {\n      ...useRelayHandoffTestModuleStreamName_name\n      __module_operation_useRelayHandoffTestModuleStream_user: js(module: \"useRelayHandoffTestModuleStreamName_name$normalization.graphql\", id: \"useRelayHandoffTestModuleStream_user.nameRenderer\")\n      __module_component_useRelayHandoffTestModuleStream_user: js(module: \"PlainUserNameRenderer.react\", id: \"useRelayHandoffTestModuleStream_user.nameRenderer\")\n    }\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./useRelayHandoffTestModuleStream_user$normalization.graphql'),
        "fragment": require('./useRelayHandoffTestModuleStream_user.graphql')
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "6e62dc951ebaa7a0ffc1f4ca97eab998";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  useRelayHandoffTestModuleStreamQuery$variables,
  useRelayHandoffTestModuleStreamQuery$data,
>*/);
