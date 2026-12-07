/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a89863ccbb412a3e220cba0cc012588e>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { ExecuteClientOperationTestDeferredBroken_user$fragmentType } from "./ExecuteClientOperationTestDeferredBroken_user.graphql";
export type ExecuteClientOperationTestDeferBrokenQuery$variables = {};
export type ExecuteClientOperationTestDeferBrokenQuery$data = {
  readonly me: ?{
    readonly name: ?string,
    readonly $fragmentSpreads: ExecuteClientOperationTestDeferredBroken_user$fragmentType,
  },
};
export type ExecuteClientOperationTestDeferBrokenQuery = {
  response: ExecuteClientOperationTestDeferBrokenQuery$data,
  variables: ExecuteClientOperationTestDeferBrokenQuery$variables,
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
    "name": "ExecuteClientOperationTestDeferBrokenQuery",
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
                "name": "ExecuteClientOperationTestDeferredBroken_user"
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
    "name": "ExecuteClientOperationTestDeferBrokenQuery",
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
            "label": "ExecuteClientOperationTestDeferBrokenQuery$defer$broken",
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
    "cacheID": "44433528f08afa773c77a9234ee9bb68",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestDeferBrokenQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestDeferBrokenQuery {\n  me {\n    name\n    ...ExecuteClientOperationTestDeferredBroken_user @defer(label: \"ExecuteClientOperationTestDeferBrokenQuery$defer$broken\")\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestBroken on User {\n  name\n}\n\nfragment ExecuteClientOperationTestDeferredBroken_user on User {\n  ...ExecuteClientOperationTestBroken\n}\n"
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
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "2b13500373893c78274ee32bc94868d6";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestDeferBrokenQuery$variables,
  ExecuteClientOperationTestDeferBrokenQuery$data,
>*/);
