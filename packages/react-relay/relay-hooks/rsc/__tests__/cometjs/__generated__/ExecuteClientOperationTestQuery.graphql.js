/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<7e615ec3abbbb8c717333ced745be3f9>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { Node } from "react";
export type ExecuteClientOperationTestQuery$variables = {};
export type ExecuteClientOperationTestQuery$data = {
  readonly me: ?{
    readonly name: ?string,
    readonly panel: Node,
    readonly value: ?string,
  },
};
export type ExecuteClientOperationTestQuery = {
  response: ExecuteClientOperationTestQuery$data,
  variables: ExecuteClientOperationTestQuery$variables,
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
    "name": "ExecuteClientOperationTestQuery",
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
    "name": "ExecuteClientOperationTestQuery",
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
    "cacheID": "0387c144d593fa578b9e5f75aadbbc72",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestQuery {\n  me {\n    name\n    ...ExecuteClientOperationTestValue\n    ...ExecuteClientOperationTestPanel_user\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestPanel_user on User {\n  name\n}\n\nfragment ExecuteClientOperationTestValue on User {\n  name\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "cc5328e563855764d3551d719968bdfc";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestQuery$variables,
  ExecuteClientOperationTestQuery$data,
>*/);
