/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<4abfff4cee0721e81f567d0a7dcca79a>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { NormalizationSplitOperation } from 'relay-runtime';

*/

var node/*: NormalizationSplitOperation*/ = {
  "kind": "SplitOperation",
  "metadata": {},
  "name": "RelayServerValuesTestStream_user$normalization",
  "selections": [
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "first",
          "value": 1000
        }
      ],
      "concreteType": "FriendsConnection",
      "kind": "LinkedField",
      "name": "friends",
      "plural": false,
      "selections": [
        {
          "if": null,
          "kind": "Stream",
          "label": "RelayServerValuesTestStream_user$stream$edges",
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "FriendsEdge",
              "kind": "LinkedField",
              "name": "edges",
              "plural": true,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "User",
                  "kind": "LinkedField",
                  "name": "node",
                  "plural": false,
                  "selections": [
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "name",
                      "storageKey": null
                    },
                    {
                      "args": null,
                      "fragment": require('./RelayServerValuesTestLength$normalization.graphql'),
                      "kind": "FragmentSpread",
                      "skipCopy": true,
                      "rscIdentityArgs": null,
                      "rscRenderID": "rsc-render:v2:27:RelayServerValuesTestLength:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:22:serverValuesTestLength"
                    },
                    {
                      "kind": "ClientExtension",
                      "selections": [
                        {
                          "alias": null,
                          "args": null,
                          "kind": "ScalarField",
                          "name": "__id",
                          "storageKey": null
                        },
                        {
                          "alias": null,
                          "args": null,
                          "filters": null,
                          "copyField": "serverValue$b399bccb74e0f37b",
                          "handle": "rsc",
                          "key": "b399bccb74e0f37b",
                          "kind": "ScalarHandle",
                          "name": "__id",
                          "handleArgs": [
                            {
                              "kind": "Literal",
                              "name": "__definitionID",
                              "value": "b399bccb74e0f37b"
                            },
                            {
                              "kind": "Literal",
                              "name": "__responseKey",
                              "value": "serverValuesTestLength"
                            }
                          ]
                        }
                      ]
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
              ],
              "storageKey": null
            }
          ]
        }
      ],
      "storageKey": "friends(first:1000)"
    }
  ]
};

if (__DEV__) {
  (node/*:: as any*/).hash = "e85af96402f8c25adb02a84052f39f99";
}

module.exports = node;
