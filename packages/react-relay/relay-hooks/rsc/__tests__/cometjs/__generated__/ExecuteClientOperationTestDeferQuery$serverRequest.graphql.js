/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<70d14c80584fd6d6c686f8312e1a1e3b>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestDeferred_user$fragmentType } from "./ExecuteClientOperationTestDeferred_user.graphql";
export type ExecuteClientOperationTestDeferQuery$variables = {};
export type ExecuteClientOperationTestDeferQuery$data = {
  readonly me: ?{
    readonly name: ?string,
    readonly $fragmentSpreads: ExecuteClientOperationTestDeferred_user$fragmentType,
  },
};
export type ExecuteClientOperationTestDeferQuery = {
  response: ExecuteClientOperationTestDeferQuery$data,
  variables: ExecuteClientOperationTestDeferQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestDeferQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          {
            "kind": "Defer",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ExecuteClientOperationTestDeferred_user"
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
    "name": "ExecuteClientOperationTestDeferQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v0/*:: as any*/),
          {
            "if": null,
            "kind": "Defer",
            "label": "ExecuteClientOperationTestDeferQuery$defer$deferred",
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
    "cacheID": "feb6831ed0600c0d53dddf70a0e77652",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestDeferQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestDeferQuery {\n  me {\n    name\n    ...ExecuteClientOperationTestDeferred_user @defer(label: \"ExecuteClientOperationTestDeferQuery$defer$deferred\")\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestDeferred_user on User {\n  ...ExecuteClientOperationTestValue\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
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
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "cfb581145493d09155b3c657155ce3b6";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestDeferQuery$variables,
  ExecuteClientOperationTestDeferQuery$data,
>*/);
