/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<bd012098d8fd13d61e11b5efe9f069b7>>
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
  "name": "RelayServerValuesTestCard_user$normalization",
  "selections": [
    {
      "args": null,
      "fragment": require('./RelayServerValuesTestAsync$normalization.graphql'),
      "kind": "FragmentSpread",
      "skipCopy": true,
      "rscIdentityArgs": null,
      "rscRenderID": "rsc-render:v2:26:RelayServerValuesTestAsync:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:21:serverValuesTestAsync"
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
          "copyField": "serverValue$af96938a163b0bff",
          "handle": "rsc",
          "key": "af96938a163b0bff",
          "kind": "ScalarHandle",
          "name": "__id",
          "handleArgs": [
            {
              "kind": "Literal",
              "name": "__definitionID",
              "value": "af96938a163b0bff"
            },
            {
              "kind": "Literal",
              "name": "__responseKey",
              "value": "serverValuesTestAsync"
            }
          ]
        }
      ]
    }
  ]
};

if (__DEV__) {
  (node/*:: as any*/).hash = "45c63ed2e752c2042c5d265007b4844a";
}

module.exports = node;
