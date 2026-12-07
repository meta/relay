/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<611773767e8d35b107bb88bd0fbcf731>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestNonNullJSONQuery$variables = {};
export type RelayServerValuesTestNonNullJSONQuery$data = {
  readonly me: ?{
    readonly value: ?ReadonlyArray<any>,
  },
};
export type RelayServerValuesTestNonNullJSONQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestNonNullJSONQuery$data,
  variables: RelayServerValuesTestNonNullJSONQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestNonNullJSONQuery",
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
            "name": "serverValue$a176646b170a81cb",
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
    "name": "RelayServerValuesTestNonNullJSONQuery",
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
            "fragment": require('./RelayServerValuesTestNonNullJSON$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:32:RelayServerValuesTestNonNullJSON:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:27:serverValuesTestNonNullJSON"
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
                "copyField": "serverValue$a176646b170a81cb",
                "handle": "rsc",
                "key": "a176646b170a81cb",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "a176646b170a81cb"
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
    "cacheID": "e2e0fb121ae331fd69c2c2eb933ff45b",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestNonNullJSONQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestNonNullJSONQuery {\n  me {\n    ...RelayServerValuesTestNonNullJSON\n    id\n  }\n}\n\nfragment RelayServerValuesTestNonNullJSON on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "a176646b170a81cb",
        "normalizationFragment": require('./RelayServerValuesTestNonNullJSON$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestNonNullJSON.graphql'),
        "resolverExportName": "serverValuesTestNonNullJSON",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "[JSON!]"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "23bccf67fa7e395d76b6b4361419ca2d";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestNonNullJSONQuery$variables,
  RelayServerValuesTestNonNullJSONQuery$data,
>*/);
