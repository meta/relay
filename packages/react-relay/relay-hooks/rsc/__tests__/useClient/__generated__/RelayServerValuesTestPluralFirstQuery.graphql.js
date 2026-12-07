/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<28f73b2d4e067d9cef35d79ff536a8d0>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayServerValuesTestPlural_users$fragmentType } from "./RelayServerValuesTestPlural_users.graphql";
export type RelayServerValuesTestPluralFirstQuery$variables = {};
export type RelayServerValuesTestPluralFirstQuery$data = {
  readonly nodes: ?ReadonlyArray<?{
    readonly $serverFragment: true,
    readonly $fragmentSpreads: RelayServerValuesTestPlural_users$fragmentType,
  }>,
};
export type RelayServerValuesTestPluralFirstQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestPluralFirstQuery$data,
  variables: RelayServerValuesTestPluralFirstQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "ids",
    "value": [
      "1"
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestPluralFirstQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RelayServerValuesTestPlural_users"
          }
        ],
        "storageKey": "nodes(ids:[\"1\"])"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "RelayServerValuesTestPluralFirstQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": [
              {
                "args": null,
                "fragment": require('./RelayServerValuesTestLength$normalization.graphql'),
                "kind": "FragmentSpread",
                "skipCopy": true,
                "rscIdentityArgs": null,
                "rscRenderID": "rsc-render:v2:27:RelayServerValuesTestLength:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:22:serverValuesTestLength"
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
                    "copyField": "serverValue$b399bccb74e0f37b",
                    "handle": "rsc",
                    "key": "b399bccb74e0f37b",
                    "kind": "ScalarHandle",
                    "name": "__id",
                    "handleArgs": [
                      {
                        "kind": "Literal",
                        "name": "__definitionID",
                        "value": "b399bccb74e0f37b"
                      },
                      {
                        "kind": "Literal",
                        "name": "__responseKey",
                        "value": "serverValuesTestLength"
                      }
                    ]
                  }
                ]
              }
            ],
            "type": "User",
            "abstractKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "nodes(ids:[\"1\"])"
      }
    ]
  },
  "params": {
    "cacheID": "b47e0b74f92556be6d2f1408a6c548f6",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestPluralFirstQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestPluralFirstQuery {\n  nodes(ids: [\"1\"]) {\n    __typename\n    ...RelayServerValuesTestPlural_users\n    id\n  }\n}\n\nfragment RelayServerValuesTestLength on User {\n  name\n}\n\nfragment RelayServerValuesTestPlural_users on User {\n  ...RelayServerValuesTestLength\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "b399bccb74e0f37b",
        "normalizationFragment": require('./RelayServerValuesTestLength$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestLength.graphql'),
        "resolverExportName": "serverValuesTestLength",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "Int"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "674450af9cfc80c2419523b1ba57d58d";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestPluralFirstQuery$variables,
  RelayServerValuesTestPluralFirstQuery$data,
>*/);
