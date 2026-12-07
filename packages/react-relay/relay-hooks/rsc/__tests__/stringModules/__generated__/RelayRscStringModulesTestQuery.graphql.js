/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<1aaf6cabd2cf53947464f2eedc09b569>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @indirectDataDrivenDependency RelayRscStringModulesTest_user.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"PlainUserNameRenderer.react","fragment":"RelayRscStringModulesTestPlain_name$normalization.graphql"}},"plural":false}

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayRscStringModulesTest_user$fragmentType } from "./RelayRscStringModulesTest_user.graphql";
export type RelayRscStringModulesTestQuery$variables = {};
export type RelayRscStringModulesTestQuery$data = {
  readonly me: ?{
    readonly client: {
      readonly $fragmentSpreads: RelayRscStringModulesTest_user$fragmentType,
    },
  },
};
export type RelayRscStringModulesTestQuery = {
  readonly $serverOperation: true,
  response: RelayRscStringModulesTestQuery$data,
  variables: RelayRscStringModulesTestQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayRscStringModulesTestQuery",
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
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "RelayRscStringModulesTest_user"
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "client"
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
    "name": "RelayRscStringModulesTestQuery",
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
            "args": [
              {
                "kind": "Literal",
                "name": "supported",
                "value": "1AwQS7"
              }
            ],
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
                    "documentName": "RelayRscStringModulesTest_user",
                    "fragmentName": "RelayRscStringModulesTestPlain_name",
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
    "cacheID": "f1893487cfa24931e17c0a113d284620",
    "id": null,
    "metadata": {},
    "name": "RelayRscStringModulesTestQuery",
    "operationKind": "query",
    "text": "query RelayRscStringModulesTestQuery {\n  me {\n    ...RelayRscStringModulesTest_user\n    id\n  }\n}\n\nfragment RelayRscStringModulesTestPanel_renderer on PlainUserNameRenderer {\n  plaintext\n}\n\nfragment RelayRscStringModulesTestPlain_name on PlainUserNameRenderer {\n  ...RelayRscStringModulesTestPanel_renderer\n}\n\nfragment RelayRscStringModulesTest_user on User {\n  nameRenderer(supported: [\"PlainUserNameRenderer\"]) {\n    __typename\n    ... on PlainUserNameRenderer {\n      ...RelayRscStringModulesTestPlain_name\n      __module_operation_RelayRscStringModulesTest_user: js(module: \"RelayRscStringModulesTestPlain_name$normalization.graphql\", id: \"RelayRscStringModulesTest_user.nameRenderer\")\n      __module_component_RelayRscStringModulesTest_user: js(module: \"PlainUserNameRenderer.react\", id: \"RelayRscStringModulesTest_user.nameRenderer\")\n    }\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscStringModulesTest_user$handoffNormalization.graphql'),
        "fragment": require('./RelayRscStringModulesTest_user.graphql')
      }
    ],
    "moduleNormalizations": {
      "RelayRscStringModulesTestPlain_name$normalization.graphql": require('./RelayRscStringModulesTestPlain_name$handoffNormalization.graphql')
    },
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "StringModulesTestPanel",
        "componentModuleProvider": () => require('../RelayRscStringModulesTestPanelResolver'),
        "definitionID": "2314f4523f36eec3",
        "fragmentPropName": "renderer",
        "normalizationFragment": require('./RelayRscStringModulesTestPanel_renderer$normalization.graphql'),
        "readerFragment": require('./RelayRscStringModulesTestPanel_renderer.graphql'),
        "renderID": "rsc-render:v2:39:RelayRscStringModulesTestPanel_renderer:90:react-relay/relay-hooks/rsc/__tests__/stringModules/RelayRscStringModulesTestPanelResolver:22:StringModulesTestPanel"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "af997babec292351f3bb4c68380a45e7";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscStringModulesTestQuery$variables,
  RelayRscStringModulesTestQuery$data,
>*/);
