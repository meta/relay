/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<8739f373f00685844fe7e3d9c9601e1f>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestAsyncSecondQuery$variables = {};
export type RelayServerValuesTestAsyncSecondQuery$data = {
  readonly me: ?{
    readonly second: ?string,
  },
};
export type RelayServerValuesTestAsyncSecondQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestAsyncSecondQuery$data,
  variables: RelayServerValuesTestAsyncSecondQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestAsyncSecondQuery",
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
    "name": "RelayServerValuesTestAsyncSecondQuery",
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
    "cacheID": "77b89559cc972d53ae07f96abb05634f",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestAsyncSecondQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestAsyncSecondQuery {\n  me {\n    ...RelayServerValuesTestAsync\n    id\n  }\n}\n\nfragment RelayServerValuesTestAsync on User {\n  name\n}\n"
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
  (node/*:: as any*/).hash = "fa651e28a2d387ac80df8eebc94ff44e";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestAsyncSecondQuery$variables,
  RelayServerValuesTestAsyncSecondQuery$data,
>*/);
