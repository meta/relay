/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<25ac7c6355b695dc263f373a83c6affe>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestOuter_user$fragmentType } from "./ExecuteClientOperationTestOuter_user.graphql";
export type ExecuteClientOperationTestNestedDeferQuery$variables = {};
export type ExecuteClientOperationTestNestedDeferQuery$data = {
  readonly me: ?{
    readonly $fragmentSpreads: ExecuteClientOperationTestOuter_user$fragmentType,
  },
};
export type ExecuteClientOperationTestNestedDeferQuery = {
  response: ExecuteClientOperationTestNestedDeferQuery$data,
  variables: ExecuteClientOperationTestNestedDeferQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestNestedDeferQuery",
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
            "kind": "Defer",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ExecuteClientOperationTestOuter_user"
              }
            ]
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
    "name": "ExecuteClientOperationTestNestedDeferQuery",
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
            "if": null,
            "kind": "Defer",
            "label": "ExecuteClientOperationTestNestedDeferQuery$defer$outer",
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "name",
                "storageKey": null
              },
              {
                "if": null,
                "kind": "Defer",
                "label": "ExecuteClientOperationTestOuter_user$defer$inner",
                "selections": [
                  {
                    "args": null,
                    "fragment": require('./ExecuteClientOperationTestValue$normalization.graphql'),
                    "kind": "FragmentSpread",
                    "skipCopy": true,
                    "rscIdentityArgs": null,
                    "rscRenderID": "rsc-render:v2:31:ExecuteClientOperationTestValue:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:clientRootedValue"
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
                        "copyField": "serverValue$b31d5f100a096cff",
                        "handle": "rsc",
                        "key": "b31d5f100a096cff",
                        "kind": "ScalarHandle",
                        "name": "__id",
                        "handleArgs": [
                          {
                            "kind": "Literal",
                            "name": "__definitionID",
                            "value": "b31d5f100a096cff"
                          },
                          {
                            "kind": "Literal",
                            "name": "__responseKey",
                            "value": "value"
                          }
                        ]
                      }
                    ]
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
    "cacheID": "5e158793c359625ab47afb0114cab1c8",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestNestedDeferQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestNestedDeferQuery {\n  me {\n    ...ExecuteClientOperationTestOuter_user @defer(label: \"ExecuteClientOperationTestNestedDeferQuery$defer$outer\")\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestInner_user on User {\n  ...ExecuteClientOperationTestValue\n}\n\nfragment ExecuteClientOperationTestOuter_user on User {\n  name\n  ...ExecuteClientOperationTestInner_user @defer(label: \"ExecuteClientOperationTestOuter_user$defer$inner\")\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "b31d5f100a096cff",
        "normalizationFragment": require('./ExecuteClientOperationTestValue$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestValue.graphql'),
        "resolverExportName": "clientRootedValue",
        "resolverModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "f8d465d6db93ef6c8c8d34f0cd5b3efd";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestNestedDeferQuery$variables,
  ExecuteClientOperationTestNestedDeferQuery$data,
>*/);
