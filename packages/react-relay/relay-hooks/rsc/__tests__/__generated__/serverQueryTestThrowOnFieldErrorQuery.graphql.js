/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<8391b694a6161a15cb032a3309983bf6>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type serverQueryTestThrowOnFieldErrorQuery$variables = {};
export type serverQueryTestThrowOnFieldErrorQuery$data = {
  readonly me: ?{
    readonly name: ?string,
  },
};
export type serverQueryTestThrowOnFieldErrorQuery = {
  readonly $serverOperation: true,
  response: serverQueryTestThrowOnFieldErrorQuery$data,
  variables: serverQueryTestThrowOnFieldErrorQuery$variables,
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
    "metadata": {
      "throwOnFieldError": true
    },
    "name": "serverQueryTestThrowOnFieldErrorQuery",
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
    "name": "serverQueryTestThrowOnFieldErrorQuery",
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
    "cacheID": "53e4b7c49a1c25315d09811324053f5c",
    "id": null,
    "metadata": {},
    "name": "serverQueryTestThrowOnFieldErrorQuery",
    "operationKind": "query",
    "text": "query serverQueryTestThrowOnFieldErrorQuery {\n  me {\n    name\n    id\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": []
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "1f55863424c9619b81b2900d3d7002c9";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryTestThrowOnFieldErrorQuery$variables,
  serverQueryTestThrowOnFieldErrorQuery$data,
>*/);
