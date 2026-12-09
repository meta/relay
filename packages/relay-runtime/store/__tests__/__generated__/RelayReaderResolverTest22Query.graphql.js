/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<45f5e82563dcea68ef55a87c7c7f2da0>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
import type { UserProfilePictureWithRuntimeArgumentResolver$key } from "./../resolvers/__generated__/UserProfilePictureWithRuntimeArgumentResolver.graphql";
import {user_profile_picture_uri_with_scale_and_additional_argument as userUserProfilePictureUriWithScaleAndAdditionalArgumentResolverType} from "../resolvers/UserProfilePictureWithRuntimeArgumentResolver.js";
import type { TestResolverContextType } from "../../../mutations/__tests__/TestResolverContextType";
// Type assertion validating that `userUserProfilePictureUriWithScaleAndAdditionalArgumentResolverType` resolver is correctly implemented.
// A type error here indicates that the type signature of the resolver module is incorrect.
(userUserProfilePictureUriWithScaleAndAdditionalArgumentResolverType as (
  rootKey: UserProfilePictureWithRuntimeArgumentResolver$key,
  args: {
    name: ?string,
    scale: ?number,
  },
  context: TestResolverContextType,
) => ?string);
export type RelayReaderResolverTest22Query$variables = {
  name?: ?string,
  scale: number,
};
export type RelayReaderResolverTest22Query$data = {
  readonly me: ?{
    readonly profile_picture: ?string,
  },
};
export type RelayReaderResolverTest22Query = {
  response: RelayReaderResolverTest22Query$data,
  variables: RelayReaderResolverTest22Query$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "name"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scale"
},
v2 = {
  "kind": "Variable",
  "name": "name",
  "variableName": "name"
},
v3 = {
  "kind": "Variable",
  "name": "scale",
  "variableName": "scale"
},
v4 = [
  (v3/*:: as any*/)
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*:: as any*/),
      (v1/*:: as any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayReaderResolverTest22Query",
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
            "alias": "profile_picture",
            "args": [
              (v2/*:: as any*/)
            ],
            "fragment": {
              "args": (v4/*:: as any*/),
              "kind": "FragmentSpread",
              "name": "UserProfilePictureWithRuntimeArgumentResolver"
            },
            "kind": "RelayResolver",
            "name": "user_profile_picture_uri_with_scale_and_additional_argument",
            "resolverModule": require('../resolvers/UserProfilePictureWithRuntimeArgumentResolver').user_profile_picture_uri_with_scale_and_additional_argument,
            "path": "me.profile_picture"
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
    "argumentDefinitions": [
      (v1/*:: as any*/),
      (v0/*:: as any*/)
    ],
    "kind": "Operation",
    "name": "RelayReaderResolverTest22Query",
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
            "name": "user_profile_picture_uri_with_scale_and_additional_argument",
            "args": [
              (v2/*:: as any*/),
              (v3/*:: as any*/)
            ],
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "alias": null,
                  "args": (v4/*:: as any*/),
                  "concreteType": "Image",
                  "kind": "LinkedField",
                  "name": "profile_picture",
                  "plural": false,
                  "selections": [
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "uri",
                      "storageKey": null
                    }
                  ],
                  "storageKey": null
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "RelayResolver",
            "storageKey": null,
            "isOutputType": true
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
    "cacheID": "b980508bdf1a199128185bdb5c1d4625",
    "id": null,
    "metadata": {},
    "name": "RelayReaderResolverTest22Query",
    "operationKind": "query",
    "text": "query RelayReaderResolverTest22Query(\n  $scale: Float!\n) {\n  me {\n    ...UserProfilePictureWithRuntimeArgumentResolver_Z91dU\n    id\n  }\n}\n\nfragment UserProfilePictureWithRuntimeArgumentResolver_Z91dU on User {\n  profile_picture(scale: $scale) {\n    uri\n  }\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "9d02165a03ceb10eb06f4ae4ad47f1b2";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  RelayReaderResolverTest22Query$variables,
  RelayReaderResolverTest22Query$data,
>*/);
