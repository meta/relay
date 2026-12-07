/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<495e3c05ae0f74a7c5228f3bcbd7d376>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @dataDrivenDependency ExecuteClientOperationTestModuleDeferQuery.me.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"../RelayHandoffTestPlainRenderer.react","fragment":"ExecuteClientOperationTestDeferredPlain_name$normalization.graphql"}},"plural":false}

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestDeferredPlain_name$fragmentType } from "./ExecuteClientOperationTestDeferredPlain_name.graphql";
export type ExecuteClientOperationTestModuleDeferQuery$variables = {};
export type ExecuteClientOperationTestModuleDeferQuery$data = {
  readonly me: ?{
    readonly nameRenderer: ?{
      readonly __fragmentPropName?: ?string,
      readonly __module_component?: ?string,
      readonly $fragmentSpreads: ExecuteClientOperationTestDeferredPlain_name$fragmentType,
    },
    readonly value: ?string,
  },
};
export type ExecuteClientOperationTestModuleDeferQuery = {
  response: ExecuteClientOperationTestModuleDeferQuery$data,
  variables: ExecuteClientOperationTestModuleDeferQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "supported",
    "value": "1AwQS7"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestModuleDeferQuery",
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
            "name": "serverValue$b31d5f100a096cff",
            "storageKey": null
          },
          {
            "alias": null,
            "args": (v0/*:: as any*/),
            "concreteType": null,
            "kind": "LinkedField",
            "name": "nameRenderer",
            "plural": false,
            "selections": [
              {
                "kind": "InlineFragment",
                "selections": [
                  {
                    "args": null,
                    "documentName": "ExecuteClientOperationTestModuleDeferQuery",
                    "fragmentName": "ExecuteClientOperationTestDeferredPlain_name",
                    "fragmentPropName": "name",
                    "kind": "ModuleImport"
                  }
                ],
                "type": "PlainUserNameRenderer",
                "abstractKey": null
              }
            ],
            "storageKey": "nameRenderer(supported:\"1AwQS7\")"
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
    "name": "ExecuteClientOperationTestModuleDeferQuery",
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
          },
          {
            "alias": null,
            "args": (v0/*:: as any*/),
            "concreteType": null,
            "kind": "LinkedField",
            "name": "nameRenderer",
            "plural": false,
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
                    "documentName": "ExecuteClientOperationTestModuleDeferQuery",
                    "fragmentName": "ExecuteClientOperationTestDeferredPlain_name",
                    "fragmentPropName": "name",
                    "kind": "ModuleImport",
                    "componentModuleProvider": () => require('../../RelayHandoffTestPlainRenderer.react'),
                    "operationModuleProvider": require('../../RelayHandoffModuleProviders').operation('./ExecuteClientOperationTestDeferredPlain_name$normalization.graphql', () => require('./ExecuteClientOperationTestDeferredPlain_name$normalization.graphql'))
                  }
                ],
                "type": "PlainUserNameRenderer",
                "abstractKey": null
              }
            ],
            "storageKey": "nameRenderer(supported:\"1AwQS7\")"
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
    "cacheID": "87afa0d22b495b870b31e3e4ef69604b",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestModuleDeferQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestModuleDeferQuery {\n  me {\n    ...ExecuteClientOperationTestValue\n    nameRenderer(supported: [\"PlainUserNameRenderer\"]) {\n      __typename\n      ... on PlainUserNameRenderer {\n        ...ExecuteClientOperationTestDeferredPlain_name\n      }\n    }\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestDeferredPlainText_name on PlainUserNameRenderer {\n  plaintext\n}\n\nfragment ExecuteClientOperationTestDeferredPlain_name on PlainUserNameRenderer {\n  ...ExecuteClientOperationTestDeferredPlainText_name @defer(label: \"ExecuteClientOperationTestDeferredPlain_name$defer$plaintext\")\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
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
  (node/*:: as any*/).hash = "a76df3d13121a0a557707e80c42a6dbc";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestModuleDeferQuery$variables,
  ExecuteClientOperationTestModuleDeferQuery$data,
>*/);
