/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<35eda8e3df9fbd786a096c1264627a6e>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { Node } from "react";
export type ExecuteClientOperationTestInstancesQuery$variables = {};
export type ExecuteClientOperationTestInstancesQuery$data = {
  readonly me: ?{
    readonly enlarged: Node,
    readonly thumbnail: Node,
  },
};
export type ExecuteClientOperationTestInstancesQuery = {
  response: ExecuteClientOperationTestInstancesQuery$data,
  variables: ExecuteClientOperationTestInstancesQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "alias": "thumbnail",
  "args": [
    {
      "kind": "Literal",
      "name": "size",
      "value": [
        32
      ]
    }
  ],
  "kind": "ScalarField",
  "name": "rsc$38c111c3575d65e7",
  "storageKey": null
},
v1 = {
  "alias": "enlarged",
  "args": [
    {
      "kind": "Literal",
      "name": "size",
      "value": [
        128
      ]
    }
  ],
  "kind": "ScalarField",
  "name": "rsc$38c111c3575d65e7",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ExecuteClientOperationTestInstancesQuery",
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
          (v1/*:: as any*/)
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
    "name": "ExecuteClientOperationTestInstancesQuery",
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
    "cacheID": "a519b47e92bbcf8b657bb72d8876a0af",
    "id": null,
    "metadata": {},
    "name": "ExecuteClientOperationTestInstancesQuery",
    "operationKind": "query",
    "text": "query ExecuteClientOperationTestInstancesQuery {\n  me {\n    ...RelayRscRootFragmentInstancesTestPhotoPanel_user_rscd79c1567_8Anvp\n    ...RelayRscRootFragmentInstancesTestPhotoPanel_user_rsc96ba9907_3XVh3N\n    id\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestPhotoImage_user_rsc96ba9907_14pmJt on User {\n  profilePicture_rsc96ba9907: profilePicture(size: [128]) {\n    uri\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestPhotoImage_user_rscd79c1567_36JgMv on User {\n  profilePicture_rscd79c1567: profilePicture(size: [32]) {\n    uri\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestPhotoPanel_user_rsc96ba9907_3XVh3N on User {\n  name\n  ...RelayRscRootFragmentInstancesTestPhoto_user_rsc96ba9907_3XVh3N\n}\n\nfragment RelayRscRootFragmentInstancesTestPhotoPanel_user_rscd79c1567_8Anvp on User {\n  name\n  ...RelayRscRootFragmentInstancesTestPhoto_user_rscd79c1567_8Anvp\n}\n\nfragment RelayRscRootFragmentInstancesTestPhoto_user_rsc96ba9907_3XVh3N on User {\n  ...RelayRscRootFragmentInstancesTestPhotoImage_user_rsc96ba9907_14pmJt\n}\n\nfragment RelayRscRootFragmentInstancesTestPhoto_user_rscd79c1567_8Anvp on User {\n  ...RelayRscRootFragmentInstancesTestPhotoImage_user_rscd79c1567_36JgMv\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "da7f8b1f0c6fbcfb296af2262cd46ecd";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  ExecuteClientOperationTestInstancesQuery$variables,
  ExecuteClientOperationTestInstancesQuery$data,
>*/);
