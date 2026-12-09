/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<167d94b5793c2eef39e2b445c83e2a06>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { UserProfilePictureWithDefaultValueResolver$key } from "./../resolvers/__generated__/UserProfilePictureWithDefaultValueResolver.graphql";
import {user_profile_picture_uri_with_scale_and_default_value as userUserProfilePictureUriWithScaleAndDefaultValueResolverType} from "../resolvers/UserProfilePictureWithDefaultValueResolver.js";
import type { TestResolverContextType } from "../../../mutations/__tests__/TestResolverContextType";
// Type assertion validating that `userUserProfilePictureUriWithScaleAndDefaultValueResolverType` resolver is correctly implemented.
// A type error here indicates that the type signature of the resolver module is incorrect.
(userUserProfilePictureUriWithScaleAndDefaultValueResolverType as (
  rootKey: UserProfilePictureWithDefaultValueResolver$key,
  args: {
    scale: ?number,
  },
  context: TestResolverContextType,
) => ?string);
export type RelayReaderResolverTest19Query$variables = {
  scale?: ?number,
};
export type RelayReaderResolverTest19Query$data = {
  readonly me: ?{
    readonly big_profile_picture: ?{
      readonly uri: ?string,
    },
    readonly profile_picture2: ?string,
  },
};
export type RelayReaderResolverTest19Query = {
  response: RelayReaderResolverTest19Query$data,
  variables: RelayReaderResolverTest19Query$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "scale"
  }
],
v1 = [
  {
    "kind": "Literal",
    "name": "scale",
    "value": 2
  }
],
v2 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "uri",
    "storageKey": null
  }
],
v3 = {
  "alias": "big_profile_picture",
  "args": [
    {
      "kind": "Variable",
      "name": "scale",
      "variableName": "scale"
    }
  ],
  "concreteType": "Image",
  "kind": "LinkedField",
  "name": "profile_picture",
  "plural": false,
  "selections": (v2/*:: as any*/),
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayReaderResolverTest19Query",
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
            "alias": "profile_picture2",
            "args": [],
            "fragment": {
              "args": (v1/*:: as any*/),
              "kind": "FragmentSpread",
              "name": "UserProfilePictureWithDefaultValueResolver"
            },
            "kind": "RelayResolver",
            "name": "user_profile_picture_uri_with_scale_and_default_value",
            "resolverModule": require('../resolvers/UserProfilePictureWithDefaultValueResolver').user_profile_picture_uri_with_scale_and_default_value,
            "path": "me.profile_picture2"
          },
          (v3/*:: as any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "RelayReaderResolverTest19Query",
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
            "name": "user_profile_picture_uri_with_scale_and_default_value",
            "args": (v1/*:: as any*/),
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "alias": null,
                  "args": (v1/*:: as any*/),
                  "concreteType": "Image",
                  "kind": "LinkedField",
                  "name": "profile_picture",
                  "plural": false,
                  "selections": (v2/*:: as any*/),
                  "storageKey": "profile_picture(scale:2)"
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "RelayResolver",
            "storageKey": "user_profile_picture_uri_with_scale_and_default_value(scale:2)",
            "isOutputType": true
          },
          (v3/*:: as any*/),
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
    "cacheID": "a9eadb6d54c521a3382b882959829e51",
    "id": null,
    "metadata": {},
    "name": "RelayReaderResolverTest19Query",
    "operationKind": "query",
    "text": "query RelayReaderResolverTest19Query(\n  $scale: Float\n) {\n  me {\n    ...UserProfilePictureWithDefaultValueResolver_42I9Ds\n    big_profile_picture: profile_picture(scale: $scale) {\n      uri\n    }\n    id\n  }\n}\n\nfragment UserProfilePictureWithDefaultValueResolver_42I9Ds on User {\n  profile_picture(scale: 2) {\n    uri\n  }\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "093746388fb9fdb94eaeedff006ab715";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  RelayReaderResolverTest19Query$variables,
  RelayReaderResolverTest19Query$data,
>*/);
