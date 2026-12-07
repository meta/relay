/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2f371d2d0a3dce9f56f7e790294e1b39>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { serverQueryPartialValuesTest_query$fragmentType } from "./serverQueryPartialValuesTest_query.graphql";
export type serverQueryPartialValuesTestSpreadQuery$variables = {};
export type serverQueryPartialValuesTestSpreadQuery$data = {
  readonly $serverFragment: true,
  readonly $fragmentSpreads: serverQueryPartialValuesTest_query$fragmentType,
};
export type serverQueryPartialValuesTestSpreadQuery = {
  readonly $serverOperation: true,
  response: serverQueryPartialValuesTestSpreadQuery$data,
  variables: serverQueryPartialValuesTestSpreadQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "serverQueryPartialValuesTestSpreadQuery",
    "selections": [
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "serverQueryPartialValuesTest_query"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "serverQueryPartialValuesTestSpreadQuery",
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
    "cacheID": "85493d61725e5a0a9c2499ae41a66c30",
    "id": null,
    "metadata": {},
    "name": "serverQueryPartialValuesTestSpreadQuery",
    "operationKind": "query",
    "text": "query serverQueryPartialValuesTestSpreadQuery {\n  ...serverQueryPartialValuesTest_query\n}\n\nfragment RelayServerValuesTestAsync on User {\n  name\n}\n\nfragment serverQueryPartialValuesTest_query on Query {\n  me {\n    ...RelayServerValuesTestAsync\n    id\n  }\n}\n"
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
  (node/*:: as any*/).hash = "6c13a0d906066089c99de6a5172d8d82";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryPartialValuesTestSpreadQuery$variables,
  serverQueryPartialValuesTestSpreadQuery$data,
>*/);
