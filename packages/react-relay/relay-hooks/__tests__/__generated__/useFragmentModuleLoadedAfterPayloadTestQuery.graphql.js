/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<9dd7fdc8e478ec3a75cc2ba0455af581>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @dataDrivenDependency useFragmentModuleLoadedAfterPayloadTestQuery.node.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"PlainUserNameRenderer.react","fragment":"useFragmentModuleLoadedAfterPayloadTest_name$normalization.graphql"}},"plural":false}

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { useFragmentModuleLoadedAfterPayloadTest_name$fragmentType } from "./useFragmentModuleLoadedAfterPayloadTest_name.graphql";
export type useFragmentModuleLoadedAfterPayloadTestQuery$variables = {
  id: string,
};
export type useFragmentModuleLoadedAfterPayloadTestQuery$data = {
  readonly node: ?{
    readonly nameRenderer?: ?{
      readonly __fragmentPropName?: ?string,
      readonly __module_component?: ?string,
      readonly $fragmentSpreads: useFragmentModuleLoadedAfterPayloadTest_name$fragmentType,
    },
  },
};
export type useFragmentModuleLoadedAfterPayloadTestQuery = {
  response: useFragmentModuleLoadedAfterPayloadTestQuery$data,
  variables: useFragmentModuleLoadedAfterPayloadTestQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "supported",
    "value": "1AwQS7"
  }
],
v3 = {
  "kind": "InlineFragment",
  "selections": [
    {
      "args": null,
      "documentName": "useFragmentModuleLoadedAfterPayloadTestQuery",
      "fragmentName": "useFragmentModuleLoadedAfterPayloadTest_name",
      "fragmentPropName": "name",
      "kind": "ModuleImport"
    }
  ],
  "type": "PlainUserNameRenderer",
  "abstractKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useFragmentModuleLoadedAfterPayloadTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "kind": "InlineFragment",
            "selections": [
              {
                "alias": null,
                "args": (v2/*:: as any*/),
                "concreteType": null,
                "kind": "LinkedField",
                "name": "nameRenderer",
                "plural": false,
                "selections": [
                  (v3/*:: as any*/)
                ],
                "storageKey": "nameRenderer(supported:\"1AwQS7\")"
              }
            ],
            "type": "User",
            "abstractKey": null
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
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "useFragmentModuleLoadedAfterPayloadTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          (v4/*:: as any*/),
          {
            "kind": "InlineFragment",
            "selections": [
              {
                "alias": null,
                "args": (v2/*:: as any*/),
                "concreteType": null,
                "kind": "LinkedField",
                "name": "nameRenderer",
                "plural": false,
                "selections": [
                  (v4/*:: as any*/),
                  (v3/*:: as any*/)
                ],
                "storageKey": "nameRenderer(supported:\"1AwQS7\")"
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "4236d57cbc28379bf24f73e9c4820b9c",
    "id": null,
    "metadata": {},
    "name": "useFragmentModuleLoadedAfterPayloadTestQuery",
    "operationKind": "query",
    "text": "query useFragmentModuleLoadedAfterPayloadTestQuery(\n  $id: ID!\n) {\n  node(id: $id) {\n    __typename\n    ... on User {\n      nameRenderer(supported: [\"PlainUserNameRenderer\"]) {\n        __typename\n        ... on PlainUserNameRenderer {\n          ...useFragmentModuleLoadedAfterPayloadTest_name\n          __module_operation_useFragmentModuleLoadedAfterPayloadTestQuery: js(module: \"useFragmentModuleLoadedAfterPayloadTest_name$normalization.graphql\", id: \"useFragmentModuleLoadedAfterPayloadTestQuery.node.nameRenderer\")\n          __module_component_useFragmentModuleLoadedAfterPayloadTestQuery: js(module: \"PlainUserNameRenderer.react\", id: \"useFragmentModuleLoadedAfterPayloadTestQuery.node.nameRenderer\")\n        }\n      }\n    }\n    id\n  }\n}\n\nfragment useFragmentModuleLoadedAfterPayloadTest_name on PlainUserNameRenderer {\n  plaintext\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "31649f78437dc6ad2efb8e9e9e1f7886";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  useFragmentModuleLoadedAfterPayloadTestQuery$variables,
  useFragmentModuleLoadedAfterPayloadTestQuery$data,
>*/);
