/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<9cb17d2053e1aff77dff2faf4a487aec>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayServerValuesTestToneB_user$fragmentType } from "./RelayServerValuesTestToneB_user.graphql";
export type RelayServerValuesTestToneBQuery$variables = {};
export type RelayServerValuesTestToneBQuery$data = {
  readonly me: ?{
    readonly card: {
      readonly $fragmentSpreads: RelayServerValuesTestToneB_user$fragmentType,
    },
  },
};
export type RelayServerValuesTestToneBQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestToneBQuery$data,
  variables: RelayServerValuesTestToneBQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = {
  "kind": "Literal",
  "name": "tone",
  "value": "B"
},
v1 = [
  (v0/*:: as any*/)
],
v2 = [
  "tone"
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestToneBQuery",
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
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "RelayServerValuesTestToneB_user"
                }
              ],
              "type": "User",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "card"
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
    "name": "RelayServerValuesTestToneBQuery",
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
            "args": null,
            "fragment": require('./RelayServerValuesTestTone$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v1/*:: as any*/),
            "rscRenderID": "rsc-render:v2:25:RelayServerValuesTestTone:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:20:serverValuesTestTone"
          },
          {
            "kind": "ClientExtension",
            "selections": [
              {
                "alias": null,
                "args": (v1/*:: as any*/),
                "kind": "ScalarField",
                "name": "__id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v1/*:: as any*/),
                "filters": (v2/*:: as any*/),
                "copyField": "serverValue$45eb1b9841e82303",
                "handle": "rsc",
                "key": "45eb1b9841e82303",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "45eb1b9841e82303"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "serverValuesTestTone"
                  },
                  (v0/*:: as any*/)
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
    ]
  },
  "params": {
    "cacheID": "b0bb6fa7527e9fcc454d95b57d86dc71",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestToneBQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestToneBQuery {\n  me {\n    ...RelayServerValuesTestToneB_user\n    id\n  }\n}\n\nfragment RelayServerValuesTestTone on User {\n  name\n}\n\nfragment RelayServerValuesTestToneB_user on User {\n  ...RelayServerValuesTestTone\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayServerValuesTestToneB_user$handoffNormalization.graphql'),
        "fragment": require('./RelayServerValuesTestToneB_user.graphql')
      }
    ],
    "serverValues": [
      {
        "argumentNames": (v2/*:: as any*/),
        "definitionID": "45eb1b9841e82303",
        "normalizationFragment": require('./RelayServerValuesTestTone$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestTone.graphql'),
        "resolverExportName": "serverValuesTestTone",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "74263daa92bc329b1cc35bafd0776a9e";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestToneBQuery$variables,
  RelayServerValuesTestToneBQuery$data,
>*/);
