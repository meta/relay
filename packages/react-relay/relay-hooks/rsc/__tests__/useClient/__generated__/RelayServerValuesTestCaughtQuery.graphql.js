/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a4383200a8b6181462c2524f18dbf103>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Result } from "relay-runtime";
export type RelayServerValuesTestCaughtQuery$variables = {};
export type RelayServerValuesTestCaughtQuery$data = {
  readonly me: ?{
    readonly caught: Result<?string, unknown>,
  },
};
export type RelayServerValuesTestCaughtQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestCaughtQuery$data,
  variables: RelayServerValuesTestCaughtQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestCaughtQuery",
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
            "kind": "CatchField",
            "field": {
              "alias": "caught",
              "args": null,
              "kind": "ScalarField",
              "name": "serverValue$6ec9031ed8fe7ced",
              "storageKey": null
            },
            "to": "RESULT"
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
    "name": "RelayServerValuesTestCaughtQuery",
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
            "fragment": require('./RelayServerValuesTestBroken$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:27:RelayServerValuesTestBroken:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:22:serverValuesTestBroken"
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
                "copyField": "serverValue$6ec9031ed8fe7ced",
                "handle": "rsc",
                "key": "6ec9031ed8fe7ced",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "6ec9031ed8fe7ced"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "caught"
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
    "cacheID": "82f0b7e2712e4ee7fae9e20275408898",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestCaughtQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestCaughtQuery {\n  me {\n    ...RelayServerValuesTestBroken\n    id\n  }\n}\n\nfragment RelayServerValuesTestBroken on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "6ec9031ed8fe7ced",
        "normalizationFragment": require('./RelayServerValuesTestBroken$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestBroken.graphql'),
        "resolverExportName": "serverValuesTestBroken",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "a44a40148f5ce36f49f86f96a39a277a";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestCaughtQuery$variables,
  RelayServerValuesTestCaughtQuery$data,
>*/);
