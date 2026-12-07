/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2a71c274c39888bc2c39ba450405f753>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { serverQueryPartialTestNestedDefer_user$fragmentType } from "./serverQueryPartialTestNestedDefer_user.graphql";
export type serverQueryPartialTestNestedDeferQuery$variables = {};
export type serverQueryPartialTestNestedDeferQuery$data = {
  readonly me: ?{
    readonly client: {
      readonly $fragmentSpreads: serverQueryPartialTestNestedDefer_user$fragmentType,
    },
    readonly name: ?string,
  },
};
export type serverQueryPartialTestNestedDeferQuery = {
  readonly $serverOperation: true,
  response: serverQueryPartialTestNestedDeferQuery$data,
  variables: serverQueryPartialTestNestedDeferQuery$variables,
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
    "name": "serverQueryPartialTestNestedDeferQuery",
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
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "serverQueryPartialTestNestedDefer_user"
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "client"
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
    "name": "serverQueryPartialTestNestedDeferQuery",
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
            "fragment": require('./serverQueryPartialTestNestedDefer_user$normalization.graphql'),
            "kind": "FragmentSpread"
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
    "cacheID": "d73a6101e8a7fa2231a3c86e1a0f123a",
    "id": null,
    "metadata": {},
    "name": "serverQueryPartialTestNestedDeferQuery",
    "operationKind": "query",
    "text": "query serverQueryPartialTestNestedDeferQuery {\n  me {\n    name\n    ...serverQueryPartialTestNestedDefer_user\n    id\n  }\n}\n\nfragment serverQueryPartialTestNestedDeferInner_user on User {\n  name\n}\n\nfragment serverQueryPartialTestNestedDeferName_user on User {\n  name\n  ...serverQueryPartialTestNestedDeferInner_user @defer(label: \"serverQueryPartialTestNestedDeferName_user$defer$inner\")\n}\n\nfragment serverQueryPartialTestNestedDefer_user on User {\n  ...serverQueryPartialTestNestedDeferName_user @defer(label: \"serverQueryPartialTestNestedDefer_user$defer$name\")\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./serverQueryPartialTestNestedDefer_user$normalization.graphql'),
        "fragment": require('./serverQueryPartialTestNestedDefer_user.graphql')
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "4e9033ac5f2b6dfcf59933d06c7f4a13";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  serverQueryPartialTestNestedDeferQuery$variables,
  serverQueryPartialTestNestedDeferQuery$data,
>*/);
