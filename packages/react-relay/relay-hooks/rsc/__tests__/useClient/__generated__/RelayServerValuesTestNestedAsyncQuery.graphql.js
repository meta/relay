/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<6a0fab4e084dbc353a0db3be6b916a13>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestNestedAsyncQuery$variables = {};
export type RelayServerValuesTestNestedAsyncQuery$data = {
  readonly me: ?{
    readonly value: ?string,
  },
};
export type RelayServerValuesTestNestedAsyncQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestNestedAsyncQuery$data,
  variables: RelayServerValuesTestNestedAsyncQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestNestedAsyncQuery",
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
            "alias": "value",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$4f4bc7c5a98c9dcf",
            "storageKey": null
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
    "name": "RelayServerValuesTestNestedAsyncQuery",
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
            "args": null,
            "fragment": require('./RelayServerValuesTestNestedAsync$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:32:RelayServerValuesTestNestedAsync:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:27:serverValuesTestNestedAsync"
          },
          {
            "kind": "ClientExtension",
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "__id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "filters": null,
                "copyField": "serverValue$4f4bc7c5a98c9dcf",
                "handle": "rsc",
                "key": "4f4bc7c5a98c9dcf",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "4f4bc7c5a98c9dcf"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "value"
                  }
                ]
              }
            ]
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
    "cacheID": "083e934fbebfadfff279f08cbf056148",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestNestedAsyncQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestNestedAsyncQuery {\n  me {\n    ...RelayServerValuesTestNestedAsync\n    id\n  }\n}\n\nfragment RelayServerValuesTestAsync on User {\n  name\n}\n\nfragment RelayServerValuesTestNestedAsync on User {\n  ...RelayServerValuesTestAsync\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "4f4bc7c5a98c9dcf",
        "normalizationFragment": require('./RelayServerValuesTestNestedAsync$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestNestedAsync.graphql'),
        "resolverExportName": "serverValuesTestNestedAsync",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "String"
      },
      {
        "argumentNames": [],
        "definitionID": "af96938a163b0bff",
        "normalizationFragment": require('./RelayServerValuesTestAsync$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestAsync.graphql'),
        "resolverExportName": "serverValuesTestAsync",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "29c839e23d78dc04cde1a5105036d003";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestNestedAsyncQuery$variables,
  RelayServerValuesTestNestedAsyncQuery$data,
>*/);
