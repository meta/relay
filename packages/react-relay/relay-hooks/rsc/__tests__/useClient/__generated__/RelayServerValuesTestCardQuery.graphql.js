/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<86016154dbf32abc53883599ecbbf39f>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayServerValuesTestCard_user$fragmentType } from "./RelayServerValuesTestCard_user.graphql";
export type RelayServerValuesTestCardQuery$variables = {};
export type RelayServerValuesTestCardQuery$data = {
  readonly me: ?{
    readonly card: {
      readonly $fragmentSpreads: RelayServerValuesTestCard_user$fragmentType,
    },
  },
};
export type RelayServerValuesTestCardQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestCardQuery$data,
  variables: RelayServerValuesTestCardQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestCardQuery",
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
                  "name": "RelayServerValuesTestCard_user"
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
    "name": "RelayServerValuesTestCardQuery",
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
    "cacheID": "51662cde7151a11b892a0ffc746478db",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestCardQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestCardQuery {\n  me {\n    ...RelayServerValuesTestCard_user\n    id\n  }\n}\n\nfragment RelayServerValuesTestAsync on User {\n  name\n}\n\nfragment RelayServerValuesTestCard_user on User {\n  ...RelayServerValuesTestAsync\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayServerValuesTestCard_user$handoffNormalization.graphql'),
        "fragment": require('./RelayServerValuesTestCard_user.graphql')
      }
    ],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "af96938a163b0bff",
        "normalizationFragment": require('./RelayServerValuesTestAsync$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestAsync.graphql'),
        "resolverExportName": "serverValuesTestAsync",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b1b1083672a7a244a976d78deca53ce7";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestCardQuery$variables,
  RelayServerValuesTestCardQuery$data,
>*/);
