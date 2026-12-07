/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5677bed16baffaa1c405e8c0096ed8fe>>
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
var v0 = [
  {
    "kind": "Literal",
    "name": "greeting",
    "value": "hi"
  }
],
v1 = {
  "alias": "first",
  "args": (v0/*:: as any*/),
  "kind": "ScalarField",
  "name": "rsc$2c1064bdf310b1e7",
  "storageKey": null
},
v2 = {
  "alias": "second",
  "args": (v0/*:: as any*/),
  "kind": "ScalarField",
  "name": "rsc$2c1064bdf310b1e7",
  "storageKey": null
},
v3 = {
  "alias": "a",
  "args": null,
  "kind": "ScalarField",
  "name": "serverValue$b31d5f100a096cff",
  "storageKey": null
},
v4 = {
  "alias": "b",
  "args": null,
  "kind": "ScalarField",
  "name": "serverValue$b31d5f100a096cff",
  "storageKey": null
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
          (v1/*:: as any*/),
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/)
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
          (v1/*:: as any*/),
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/),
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
