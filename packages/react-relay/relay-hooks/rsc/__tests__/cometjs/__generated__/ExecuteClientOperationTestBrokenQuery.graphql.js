/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<cd78a4f777c47b76153bb78252bba700>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
export type ExecuteClientOperationTestBrokenQuery$variables = {};
export type ExecuteClientOperationTestBrokenQuery$data = {
  readonly me: ?{
    readonly broken: ?string,
  },
};
export type ExecuteClientOperationTestBrokenQuery = {
  response: ExecuteClientOperationTestBrokenQuery$data,
  variables: ExecuteClientOperationTestBrokenQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "alias": "broken",
  "args": null,
  "kind": "ScalarField",
  "name": "serverValue$729f13720ac41ee3",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestBrokenQuery",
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
    "name": "ExecuteClientOperationTestBrokenQuery",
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
    "cacheID": "67171de7ee059cf4fa5ed8e86033f7aa",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestBrokenQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestBrokenQuery {\n  me {\n    ...ExecuteClientOperationTestBroken\n    id\n  }\n}\n\nfragment ExecuteClientOperationTestBroken on User {\n  name\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "5b3df99133e2c93994f8a39eb2da37bd";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestBrokenQuery$variables,
  ExecuteClientOperationTestBrokenQuery$data,
>*/);
