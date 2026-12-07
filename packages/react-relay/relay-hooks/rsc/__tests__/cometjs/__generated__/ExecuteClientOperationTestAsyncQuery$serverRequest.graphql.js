/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<ebc0b8329e40565f1b330470bb2782c1>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
export type ExecuteClientOperationTestAsyncQuery$variables = {};
export type ExecuteClientOperationTestAsyncQuery$data = {
  readonly me: ?{
    readonly late: ?string,
  },
};
export type ExecuteClientOperationTestAsyncQuery = {
  response: ExecuteClientOperationTestAsyncQuery$data,
  variables: ExecuteClientOperationTestAsyncQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestAsyncQuery",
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
            "alias": "late",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$840299c6a90e3b85",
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
    "name": "ExecuteClientOperationTestAsyncQuery",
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
            "fragment": require('./ExecuteClientOperationTestAsync$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:31:ExecuteClientOperationTestAsync:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:clientRootedAsync"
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
                "copyField": "serverValue$840299c6a90e3b85",
                "handle": "rsc",
                "key": "840299c6a90e3b85",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "840299c6a90e3b85"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "late"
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
    "cacheID": "89e7eb5fbff1f0e7f51cd06d5f2d6a95",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestAsyncQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestAsyncQuery {\n  me {\n    ...ExecuteClientOperationTestAsync\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestAsync on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "840299c6a90e3b85",
        "normalizationFragment": require('./ExecuteClientOperationTestAsync$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestAsync.graphql'),
        "resolverExportName": "clientRootedAsync",
        "resolverModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "ae172993df7583af47c301893817f128";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestAsyncQuery$variables,
  ExecuteClientOperationTestAsyncQuery$data,
>*/);
