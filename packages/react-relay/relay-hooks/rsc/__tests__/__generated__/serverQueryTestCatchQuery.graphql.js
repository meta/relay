/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<14cf6646410953f6391f9f640a2d96b0>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Result } from "relay-runtime";
import type { serverQueryTestCatch_user$fragmentType } from "./serverQueryTestCatch_user.graphql";
import type { serverQueryTestRequired_user$fragmentType } from "./serverQueryTestRequired_user.graphql";
export type serverQueryTestCatchQuery$variables = {};
export type serverQueryTestCatchQuery$data = {
  readonly me: ?{
    readonly $serverFragment: true,
    readonly name: Result<?string, unknown>,
    readonly $fragmentSpreads: serverQueryTestCatch_user$fragmentType & serverQueryTestRequired_user$fragmentType,
  },
};
export type serverQueryTestCatchQuery = {
  readonly $serverOperation: true,
  response: serverQueryTestCatchQuery$data,
  variables: serverQueryTestCatchQuery$variables,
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
    "name": "serverQueryTestCatchQuery",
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
            "kind": "CatchField",
            "field": (v0/*:: as any*/),
            "to": "RESULT"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "serverQueryTestCatch_user"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "serverQueryTestRequired_user"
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
    "name": "serverQueryTestCatchQuery",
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
            "name": "lastName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "username",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "emailAddresses",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "firstName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "alternate_name",
            "storageKey": null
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
    "cacheID": "9fb067580588b3d1dbfe8bc971ff3555",
    "id": null,
    "metadata": {},
    "name": "serverQueryTestCatchQuery",
    "operationKind": "query",
    "text": "query serverQueryTestCatchQuery {\n  me {\n    name\n    ...serverQueryTestCatch_user\n    ...serverQueryTestRequired_user\n    id\n  }\n}\n\nfragment serverQueryTestCatch_user on User {\n  lastName\n  username\n  emailAddresses\n}\n\nfragment serverQueryTestRequired_user on User {\n  firstName\n  alternate_name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": []
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "96a6c885b64b69eacaf6aedfcf91d82a";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryTestCatchQuery$variables,
  serverQueryTestCatchQuery$data,
>*/);
