/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<3bfe4764a2887a3ade3d4639aadc270a>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestListQuery$variables = {};
export type RelayServerValuesTestListQuery$data = {
  readonly me: ?{
    readonly value: ?ReadonlyArray<?number>,
  },
};
export type RelayServerValuesTestListQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestListQuery$data,
  variables: RelayServerValuesTestListQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestListQuery",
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
            "name": "serverValue$28bcd54b25242323",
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
    "name": "RelayServerValuesTestListQuery",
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
            "fragment": require('./RelayServerValuesTestList$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:25:RelayServerValuesTestList:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:20:serverValuesTestList"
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
                "copyField": "serverValue$28bcd54b25242323",
                "handle": "rsc",
                "key": "28bcd54b25242323",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "28bcd54b25242323"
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
    "cacheID": "c926e289b0faac34214ec97adbdf16c4",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestListQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestListQuery {\n  me {\n    ...RelayServerValuesTestList\n    id\n  }\n}\n\nfragment RelayServerValuesTestList on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "28bcd54b25242323",
        "normalizationFragment": require('./RelayServerValuesTestList$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestList.graphql'),
        "resolverExportName": "serverValuesTestList",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "[Int]"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "dd6b08204e378cc81972fd9cdd008c0c";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestListQuery$variables,
  RelayServerValuesTestListQuery$data,
>*/);
