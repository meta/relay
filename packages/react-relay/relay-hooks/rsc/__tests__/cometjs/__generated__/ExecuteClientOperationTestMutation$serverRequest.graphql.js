/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<ebefa82a7f706b819813faed5f7b5bbf>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Mutation } from 'relay-runtime';
import type { Node } from "react";
export type ActorNameChangeInput = {
  newName?: ?string,
};
export type ExecuteClientOperationTestMutation$variables = {
  input?: ?ActorNameChangeInput,
};
export type ExecuteClientOperationTestMutation$data = {
  readonly actorNameChange: ?{
    readonly actor: ?({
      readonly __typename: "User",
      readonly panel: Node,
      readonly value: ?string,
    } | {
      // This will never be '%other', but we need some
      // value in case none of the concrete values match.
      readonly __typename: "%other",
    }),
  },
};
export type ExecuteClientOperationTestMutation = {
  response: ExecuteClientOperationTestMutation$data,
  variables: ExecuteClientOperationTestMutation$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
},
v3 = {
  "kind": "Literal",
  "name": "greeting",
  "value": "m"
},
v4 = [
  (v3/*:: as any*/)
],
v5 = [
  "greeting"
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "ActorNameChangePayload",
        "kind": "LinkedField",
        "name": "actorNameChange",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": null,
            "kind": "LinkedField",
            "name": "actor",
            "plural": false,
            "selections": [
              (v2/*:: as any*/),
              {
                "kind": "InlineFragment",
                "selections": [
                  {
                    "alias": "value",
                    "args": null,
                    "kind": "ScalarField",
                    "name": "serverValue$b31d5f100a096cff",
                    "storageKey": null
                  },
                  {
                    "alias": "panel",
                    "args": (v4/*:: as any*/),
                    "kind": "ScalarField",
                    "name": "rsc$2c1064bdf310b1e7",
                    "storageKey": null
                  }
                ],
                "type": "User",
                "abstractKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "ExecuteClientOperationTestMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "ActorNameChangePayload",
        "kind": "LinkedField",
        "name": "actorNameChange",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": null,
            "kind": "LinkedField",
            "name": "actor",
            "plural": false,
            "selections": [
              (v2/*:: as any*/),
              {
                "kind": "InlineFragment",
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
                    "args": null,
                    "fragment": require('./ExecuteClientOperationTestPanel_user$normalization.graphql'),
                    "kind": "FragmentSpread",
                    "skipCopy": true,
                    "rscIdentityArgs": (v4/*:: as any*/),
                    "rscRenderID": "rsc-render:v2:36:ExecuteClientOperationTestPanel_user:81:react-relay/relay-hooks/rsc/__tests__/cometjs/ExecuteClientOperationTestResolvers:17:ClientRootedPanel"
                  },
                  {
                    "kind": "ClientExtension",
                    "selections": [
                      {
                        "alias": null,
                        "args": (v4/*:: as any*/),
                        "kind": "ScalarField",
                        "name": "__id",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": (v4/*:: as any*/),
                        "filters": (v5/*:: as any*/),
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
                          (v3/*:: as any*/)
                        ]
                      }
                    ]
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
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "af5882e1976a5fb9d2e768ae3474971d",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestMutation",
    "operationKind": "mutation",
    "text": "mutation ExecuteClientOperationTestMutation(\n  $input: ActorNameChangeInput\n) {\n  actorNameChange(input: $input) {\n    actor {\n      __typename\n      ... on User {\n        ...ExecuteClientOperationTestValue\n        ...ExecuteClientOperationTestPanel_user\n      }\n      id\n    }\n  }\n}\n\nfragment ExecuteClientOperationTestPanel_user on User {\n  name\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "rsc": [
      {
        "componentArgumentNames": (v5/*:: as any*/),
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
  (node/*:: as any*/).hash = "f5275a105202d65a812b35af47f79354";
}

module.exports = ((node/*:: as any*/)/*:: as Mutation<
  ExecuteClientOperationTestMutation$variables,
  ExecuteClientOperationTestMutation$data,
>*/);
