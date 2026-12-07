/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<67896180c4b6639726553c781040e2bc>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type serverQueryTestRequiredThrowQuery$variables = {};
export type serverQueryTestRequiredThrowQuery$data = {
  readonly me: ?{
    readonly name: string,
  },
};
export type serverQueryTestRequiredThrowQuery = {
  readonly $serverOperation: true,
  response: serverQueryTestRequiredThrowQuery$data,
  variables: serverQueryTestRequiredThrowQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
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
    "name": "serverQueryTestRequiredThrowQuery",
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
            "action": "THROW"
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
    "name": "serverQueryTestRequiredThrowQuery",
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
    "cacheID": "3448b116c76383ae611e70ddc88adca8",
    "id": null,
    "metadata": {},
    "name": "serverQueryTestRequiredThrowQuery",
    "operationKind": "query",
    "text": "query serverQueryTestRequiredThrowQuery {\n  me {\n    name\n    id\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": []
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "fee8fcd59c9b153f014a4ddbfe9e5427";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryTestRequiredThrowQuery$variables,
  serverQueryTestRequiredThrowQuery$data,
>*/);
