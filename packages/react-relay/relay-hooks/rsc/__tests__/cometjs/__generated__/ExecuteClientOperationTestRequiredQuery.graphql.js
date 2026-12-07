/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<f56704b59b8887cee2d9f1916cf11654>>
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
  "alias": "value",
  "args": null,
  "kind": "ScalarField",
  "name": "serverValue$b31d5f100a096cff",
  "storageKey": null
},
v2 = {
  "alias": "panel",
  "args": [
    {
      "kind": "Literal",
      "name": "greeting",
      "value": "hi"
    }
  ],
  "kind": "ScalarField",
  "name": "rsc$2c1064bdf310b1e7",
  "storageKey": null
};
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
          (v1/*:: as any*/),
          (v2/*:: as any*/)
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
          (v1/*:: as any*/),
          (v2/*:: as any*/),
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
