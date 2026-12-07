/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<d65b3cf08fc87d19a23e56784ebc1921>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @dataDrivenDependency ExecuteClientOperationTestModuleQuery.me.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"../RelayHandoffTestPlainRenderer.react","fragment":"ExecuteClientOperationTestPlain_name$normalization.graphql"}},"plural":false}

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestPlain_name$fragmentType } from "./ExecuteClientOperationTestPlain_name.graphql";
export type ExecuteClientOperationTestModuleQuery$variables = {};
export type ExecuteClientOperationTestModuleQuery$data = {
  readonly me: ?{
    readonly nameRenderer: ?{
      readonly __fragmentPropName?: ?string,
      readonly __module_component?: ?string,
      readonly $fragmentSpreads: ExecuteClientOperationTestPlain_name$fragmentType,
    },
    readonly value: ?string,
  },
};
export type ExecuteClientOperationTestModuleQuery = {
  response: ExecuteClientOperationTestModuleQuery$data,
  variables: ExecuteClientOperationTestModuleQuery$variables,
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
    "name": "ExecuteClientOperationTestModuleQuery",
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
                    "documentName": "ExecuteClientOperationTestModuleQuery",
                    "fragmentName": "ExecuteClientOperationTestPlain_name",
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
    "name": "ExecuteClientOperationTestModuleQuery",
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
                    "documentName": "ExecuteClientOperationTestModuleQuery",
                    "fragmentName": "ExecuteClientOperationTestPlain_name",
                    "fragmentPropName": "name",
                    "kind": "ModuleImport",
                    "componentModuleProvider": () => require('../../RelayHandoffTestPlainRenderer.react'),
                    "operationModuleProvider": require('../../RelayHandoffModuleProviders').operation('./ExecuteClientOperationTestPlain_name$normalization.graphql', () => require('./ExecuteClientOperationTestPlain_name$normalization.graphql'))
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
    "cacheID": "6375c8c52102f92601a2884dc4704a9c",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestModuleQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestModuleQuery {\n  me {\n    ...ExecuteClientOperationTestValue\n    nameRenderer(supported: [\"PlainUserNameRenderer\"]) {\n      __typename\n      ... on PlainUserNameRenderer {\n        ...ExecuteClientOperationTestPlain_name\n      }\n    }\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestPlain_name on PlainUserNameRenderer {\n  plaintext\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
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
  (node/*:: as any*/).hash = "8859dfb79c3daf8f773ad444a5b652fd";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestModuleQuery$variables,
  ExecuteClientOperationTestModuleQuery$data,
>*/);
