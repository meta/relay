/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<22d5311ea04c8479ffaf2fb9462ca357>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @dataDrivenDependency ExecuteClientOperationTestNestedModuleQuery.me.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"../RelayHandoffTestPlainRenderer.react","fragment":"ExecuteClientOperationTestOuterModule_name$normalization.graphql"}},"plural":false}
// @indirectDataDrivenDependency ExecuteClientOperationTestOuterModule_name.user.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"../RelayHandoffTestPlainRenderer.react","fragment":"ExecuteClientOperationTestPlain_name$normalization.graphql"}},"plural":false}

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestOuterModule_name$fragmentType } from "./ExecuteClientOperationTestOuterModule_name.graphql";
export type ExecuteClientOperationTestNestedModuleQuery$variables = {};
export type ExecuteClientOperationTestNestedModuleQuery$data = {
  readonly me: ?{
    readonly late: ?string,
    readonly nameRenderer: ?{
      readonly __fragmentPropName?: ?string,
      readonly __module_component?: ?string,
      readonly $fragmentSpreads: ExecuteClientOperationTestOuterModule_name$fragmentType,
    },
  },
};
export type ExecuteClientOperationTestNestedModuleQuery = {
  response: ExecuteClientOperationTestNestedModuleQuery$data,
  variables: ExecuteClientOperationTestNestedModuleQuery$variables,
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
    "name": "ExecuteClientOperationTestNestedModuleQuery",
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
                    "documentName": "ExecuteClientOperationTestNestedModuleQuery",
                    "fragmentName": "ExecuteClientOperationTestOuterModule_name",
                    "fragmentPropName": "name",
                    "kind": "ModuleImport"
                  }
                ],
                "type": "PlainUserNameRenderer",
                "abstractKey": null
              }
            ],
            "storageKey": "nameRenderer(supported:\"1AwQS7\")"
          },
          {
            "alias": "late",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$840299c6a90e3b85",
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
    "name": "ExecuteClientOperationTestNestedModuleQuery",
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
                    "documentName": "ExecuteClientOperationTestNestedModuleQuery",
                    "fragmentName": "ExecuteClientOperationTestOuterModule_name",
                    "fragmentPropName": "name",
                    "kind": "ModuleImport",
                    "componentModuleProvider": () => require('../../RelayHandoffTestPlainRenderer.react'),
                    "operationModuleProvider": require('../../RelayHandoffModuleProviders').operation('./ExecuteClientOperationTestOuterModule_name$normalization.graphql', () => require('./ExecuteClientOperationTestOuterModule_name$normalization.graphql'))
                  }
                ],
                "type": "PlainUserNameRenderer",
                "abstractKey": null
              }
            ],
            "storageKey": "nameRenderer(supported:\"1AwQS7\")"
          },
          {
            "args": null,
            "fragment": require('./ExecuteClientOperationTestAsync$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:31:ExecuteClientOperationTestAsync:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:clientRootedAsync"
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
                "copyField": "serverValue$840299c6a90e3b85",
                "handle": "rsc",
                "key": "840299c6a90e3b85",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "840299c6a90e3b85"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "late"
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
    "cacheID": "836bf13078e8126203f856648389f6a1",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestNestedModuleQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestNestedModuleQuery {\n  me {\n    nameRenderer(supported: [\"PlainUserNameRenderer\"]) {\n      __typename\n      ... on PlainUserNameRenderer {\n        ...ExecuteClientOperationTestOuterModule_name\n      }\n    }\n    ...ExecuteClientOperationTestAsync\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestAsync on User {\n  name\n}\n\nfragment ExecuteClientOperationTestOuterModule_name on PlainUserNameRenderer {\n  user {\n    nameRenderer(supported: [\"PlainUserNameRenderer\"]) {\n      __typename\n      ... on PlainUserNameRenderer {\n        ...ExecuteClientOperationTestPlain_name\n      }\n    }\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestPlain_name on PlainUserNameRenderer {\n  plaintext\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "840299c6a90e3b85",
        "normalizationFragment": require('./ExecuteClientOperationTestAsync$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestAsync.graphql'),
        "resolverExportName": "clientRootedAsync",
        "resolverModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "ff81d96d5124f02c9b75353ac1bc1689";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestNestedModuleQuery$variables,
  ExecuteClientOperationTestNestedModuleQuery$data,
>*/);
