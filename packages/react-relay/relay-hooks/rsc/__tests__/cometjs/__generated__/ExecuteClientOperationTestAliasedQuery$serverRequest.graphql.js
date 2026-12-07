/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<9a1b073322336e6cf1f909175c63582b>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { Node } from "react";
export type ExecuteClientOperationTestAliasedQuery$variables = {};
export type ExecuteClientOperationTestAliasedQuery$data = {
  readonly me: ?{
    readonly a: ?string,
    readonly b: ?string,
    readonly first: Node,
    readonly second: Node,
  },
};
export type ExecuteClientOperationTestAliasedQuery = {
  response: ExecuteClientOperationTestAliasedQuery$data,
  variables: ExecuteClientOperationTestAliasedQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "kind": "Literal",
  "name": "greeting",
  "value": "hi"
},
v1 = [
  (v0/*:: as any*/)
],
v2 = {
  "args": null,
  "fragment": require('./ExecuteClientOperationTestPanel_user$normalization.graphql'),
  "kind": "FragmentSpread",
  "skipCopy": true,
  "rscIdentityArgs": (v1/*:: as any*/),
  "rscRenderID": "rsc-render:v2:36:ExecuteClientOperationTestPanel_user:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:ClientRootedPanel"
},
v3 = {
  "alias": null,
  "args": (v1/*:: as any*/),
  "kind": "ScalarField",
  "name": "__id",
  "storageKey": null
},
v4 = [
  "greeting"
],
v5 = {
  "kind": "Literal",
  "name": "__definitionID",
  "value": "2c1064bdf310b1e7"
},
v6 = {
  "args": null,
  "fragment": require('./ExecuteClientOperationTestValue$normalization.graphql'),
  "kind": "FragmentSpread",
  "skipCopy": true,
  "rscIdentityArgs": null,
  "rscRenderID": "rsc-render:v2:31:ExecuteClientOperationTestValue:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:clientRootedValue"
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__id",
  "storageKey": null
},
v8 = {
  "kind": "Literal",
  "name": "__definitionID",
  "value": "b31d5f100a096cff"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestAliasedQuery",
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
            "alias": "first",
            "args": (v1/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$2c1064bdf310b1e7",
            "storageKey": null
          },
          {
            "alias": "second",
            "args": (v1/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$2c1064bdf310b1e7",
            "storageKey": null
          },
          {
            "alias": "a",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$b31d5f100a096cff",
            "storageKey": null
          },
          {
            "alias": "b",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$b31d5f100a096cff",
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
    "name": "ExecuteClientOperationTestAliasedQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v2/*:: as any*/),
          {
            "kind": "ClientExtension",
            "selections": [
              (v3/*:: as any*/),
              {
                "alias": null,
                "args": (v1/*:: as any*/),
                "filters": (v4/*:: as any*/),
                "copyField": "rsc$2c1064bdf310b1e7",
                "handle": "rsc",
                "key": "2c1064bdf310b1e7",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  (v5/*:: as any*/),
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "first"
                  },
                  (v0/*:: as any*/)
                ]
              }
            ]
          },
          (v2/*:: as any*/),
          {
            "kind": "ClientExtension",
            "selections": [
              (v3/*:: as any*/),
              {
                "alias": null,
                "args": (v1/*:: as any*/),
                "filters": (v4/*:: as any*/),
                "copyField": "rsc$2c1064bdf310b1e7",
                "handle": "rsc",
                "key": "2c1064bdf310b1e7",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  (v5/*:: as any*/),
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "second"
                  },
                  (v0/*:: as any*/)
                ]
              }
            ]
          },
          (v6/*:: as any*/),
          {
            "kind": "ClientExtension",
            "selections": [
              (v7/*:: as any*/),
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
                  (v8/*:: as any*/),
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "a"
                  }
                ]
              }
            ]
          },
          (v6/*:: as any*/),
          {
            "kind": "ClientExtension",
            "selections": [
              (v7/*:: as any*/),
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
                  (v8/*:: as any*/),
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "b"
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
    "cacheID": "9439bf43b7868c74a67565306a1a58be",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestAliasedQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestAliasedQuery {\n  me {\n    ...ExecuteClientOperationTestPanel_user\n    ...ExecuteClientOperationTestValue\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestPanel_user on User {\n  name\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "rsc": [
      {
        "componentArgumentNames": (v4/*:: as any*/),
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
  (node/*:: as any*/).hash = "ea6f93c3663816ac11dac17b15e7fb14";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestAliasedQuery$variables,
  ExecuteClientOperationTestAliasedQuery$data,
>*/);
