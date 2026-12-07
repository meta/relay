/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<6ce28f70a10f760bde4abb703e18410d>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
export type ExecuteClientOperationTestBrokenQuery$variables = {};
export type ExecuteClientOperationTestBrokenQuery$data = {
  readonly me: ?{
    readonly broken: ?string,
  },
};
export type ExecuteClientOperationTestBrokenQuery = {
  response: ExecuteClientOperationTestBrokenQuery$data,
  variables: ExecuteClientOperationTestBrokenQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestBrokenQuery",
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
            "alias": "broken",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$729f13720ac41ee3",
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
    "name": "ExecuteClientOperationTestBrokenQuery",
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
            "fragment": require('./ExecuteClientOperationTestBroken$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:32:ExecuteClientOperationTestBroken:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:18:clientRootedBroken"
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
                "copyField": "serverValue$729f13720ac41ee3",
                "handle": "rsc",
                "key": "729f13720ac41ee3",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "729f13720ac41ee3"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "broken"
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
    "cacheID": "67171de7ee059cf4fa5ed8e86033f7aa",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestBrokenQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestBrokenQuery {\n  me {\n    ...ExecuteClientOperationTestBroken\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestBroken on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "729f13720ac41ee3",
        "normalizationFragment": require('./ExecuteClientOperationTestBroken$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestBroken.graphql'),
        "resolverExportName": "clientRootedBroken",
        "resolverModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "5b3df99133e2c93994f8a39eb2da37bd";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestBrokenQuery$variables,
  ExecuteClientOperationTestBrokenQuery$data,
>*/);
