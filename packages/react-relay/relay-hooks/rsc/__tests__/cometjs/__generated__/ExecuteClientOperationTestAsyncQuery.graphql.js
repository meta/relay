/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<24ab17a31b027f2d7388a6686349e2ff>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
export type ExecuteClientOperationTestAsyncQuery$variables = {};
export type ExecuteClientOperationTestAsyncQuery$data = {
  readonly me: ?{
    readonly late: ?string,
  },
};
export type ExecuteClientOperationTestAsyncQuery = {
  response: ExecuteClientOperationTestAsyncQuery$data,
  variables: ExecuteClientOperationTestAsyncQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "alias": "late",
  "args": null,
  "kind": "ScalarField",
  "name": "serverValue$840299c6a90e3b85",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestAsyncQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v0/*:: as any*/)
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
    "name": "ExecuteClientOperationTestAsyncQuery",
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
    "cacheID": "89e7eb5fbff1f0e7f51cd06d5f2d6a95",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestAsyncQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestAsyncQuery {\n  me {\n    ...ExecuteClientOperationTestAsync\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestAsync on User {\n  name\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "ae172993df7583af47c301893817f128";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestAsyncQuery$variables,
  ExecuteClientOperationTestAsyncQuery$data,
>*/);
