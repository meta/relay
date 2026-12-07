/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<191ad7bf2c923224fab17494ee44b3bc>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestAsyncQuery$variables = {};
export type RelayServerValuesTestAsyncQuery$data = {
  readonly me: ?{
    readonly value: ?string,
  },
};
export type RelayServerValuesTestAsyncQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestAsyncQuery$data,
  variables: RelayServerValuesTestAsyncQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestAsyncQuery",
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
            "name": "serverValue$af96938a163b0bff",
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
    "name": "RelayServerValuesTestAsyncQuery",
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
            "fragment": require('./RelayServerValuesTestAsync$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:26:RelayServerValuesTestAsync:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:21:serverValuesTestAsync"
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
                "copyField": "serverValue$af96938a163b0bff",
                "handle": "rsc",
                "key": "af96938a163b0bff",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "af96938a163b0bff"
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
    "cacheID": "f16449ef64109b174928b940bc8735ee",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestAsyncQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestAsyncQuery {\n  me {\n    ...RelayServerValuesTestAsync\n    id\n  }\n}\n\nfragment RelayServerValuesTestAsync on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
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
  (node/*:: as any*/).hash = "25c576c417b607d4ebfa0c72d27c9e9f";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestAsyncQuery$variables,
  RelayServerValuesTestAsyncQuery$data,
>*/);
