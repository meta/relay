/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<45d22e842fdc0afe6b14c9895017cd56>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestNestedSecondQuery$variables = {};
export type RelayServerValuesTestNestedSecondQuery$data = {
  readonly me: ?{
    readonly second: ?string,
  },
};
export type RelayServerValuesTestNestedSecondQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestNestedSecondQuery$data,
  variables: RelayServerValuesTestNestedSecondQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestNestedSecondQuery",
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
            "alias": "second",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$c4b463d64bfc3cd1",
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
    "name": "RelayServerValuesTestNestedSecondQuery",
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
            "fragment": require('./RelayServerValuesTestNested$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:27:RelayServerValuesTestNested:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:22:serverValuesTestNested"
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
                "copyField": "serverValue$c4b463d64bfc3cd1",
                "handle": "rsc",
                "key": "c4b463d64bfc3cd1",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "c4b463d64bfc3cd1"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "second"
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
    "cacheID": "7330b0557f7f0d13aa31c23567f5ad4c",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestNestedSecondQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestNestedSecondQuery {\n  me {\n    ...RelayServerValuesTestNested\n    id\n  }\n}\n\nfragment RelayServerValuesTestAsync on User {\n  name\n}\n\nfragment RelayServerValuesTestNested on User {\n  ...RelayServerValuesTestAsync\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "c4b463d64bfc3cd1",
        "normalizationFragment": require('./RelayServerValuesTestNested$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestNested.graphql'),
        "resolverExportName": "serverValuesTestNested",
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
  (node/*:: as any*/).hash = "51720326224eb784bacd291ceb091fd2";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestNestedSecondQuery$variables,
  RelayServerValuesTestNestedSecondQuery$data,
>*/);
