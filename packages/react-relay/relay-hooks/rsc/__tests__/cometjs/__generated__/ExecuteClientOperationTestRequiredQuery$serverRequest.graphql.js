/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<bf560daf7ee04ef5790e03300ed558c4>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { Node } from "react";
export type ExecuteClientOperationTestRequiredQuery$variables = {};
export type ExecuteClientOperationTestRequiredQuery$data = {
  readonly me: ?{
    readonly name: string,
    readonly panel: Node,
    readonly value: ?string,
  },
};
export type ExecuteClientOperationTestRequiredQuery = {
  response: ExecuteClientOperationTestRequiredQuery$data,
  variables: ExecuteClientOperationTestRequiredQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v1 = {
  "kind": "Literal",
  "name": "greeting",
  "value": "hi"
},
v2 = [
  (v1/*:: as any*/)
],
v3 = [
  "greeting"
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestRequiredQuery",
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
            "kind": "RequiredField",
            "field": (v0/*:: as any*/),
            "action": "LOG"
          },
          {
            "alias": "value",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$b31d5f100a096cff",
            "storageKey": null
          },
          {
            "alias": "panel",
            "args": (v2/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$2c1064bdf310b1e7",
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
    "name": "ExecuteClientOperationTestRequiredQuery",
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
            "args": null,
            "fragment": require('./ExecuteClientOperationTestPanel_user$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v2/*:: as any*/),
            "rscRenderID": "rsc-render:v2:36:ExecuteClientOperationTestPanel_user:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:ClientRootedPanel"
          },
          {
            "kind": "ClientExtension",
            "selections": [
              {
                "alias": null,
                "args": (v2/*:: as any*/),
                "kind": "ScalarField",
                "name": "__id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v2/*:: as any*/),
                "filters": (v3/*:: as any*/),
                "copyField": "rsc$2c1064bdf310b1e7",
                "handle": "rsc",
                "key": "2c1064bdf310b1e7",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "2c1064bdf310b1e7"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "panel"
                  },
                  (v1/*:: as any*/)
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
    "cacheID": "dac93ea45113028bad0b437dc70ea531",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestRequiredQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestRequiredQuery {\n  me {\n    name\n    ...ExecuteClientOperationTestValue\n    ...ExecuteClientOperationTestPanel_user\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestPanel_user on User {\n  name\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "rsc": [
      {
        "componentArgumentNames": (v3/*:: as any*/),
        "componentExportName": "ClientRootedPanel",
        "componentModuleProvider": () => require('../ExecuteClientOperationTestResolvers'),
        "definitionID": "2c1064bdf310b1e7",
        "fragmentPropName": "user",
        "normalizationFragment": require('./ExecuteClientOperationTestPanel_user$normalization.graphql'),
        "readerFragment": require('./ExecuteClientOperationTestPanel_user.graphql'),
        "renderID": "rsc-render:v2:36:ExecuteClientOperationTestPanel_user:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:ClientRootedPanel"
      }
    ],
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
  (node/*:: as any*/).hash = "4c23bf6df378c5ca24a282ba7366a03e";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestRequiredQuery$variables,
  ExecuteClientOperationTestRequiredQuery$data,
>*/);
