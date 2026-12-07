/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a9f578e6766ec1ac25dc65a0d88530db>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { RelayServerValuesTestPlural_users$fragmentType } from "./RelayServerValuesTestPlural_users.graphql";
export type RelayServerValuesTestPluralDeferredQuery$variables = {};
export type RelayServerValuesTestPluralDeferredQuery$data = {
  readonly nodes: ?ReadonlyArray<?{
    readonly $serverFragment: true,
    readonly $fragmentSpreads: RelayServerValuesTestPlural_users$fragmentType,
  }>,
};
export type RelayServerValuesTestPluralDeferredQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestPluralDeferredQuery$data,
  variables: RelayServerValuesTestPluralDeferredQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "ids",
    "value": [
      "2"
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestPluralDeferredQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "kind": "Defer",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "RelayServerValuesTestPlural_users"
              }
            ]
          }
        ],
        "storageKey": "nodes(ids:[\"2\"])"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "RelayServerValuesTestPluralDeferredQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*:: as any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          {
            "if": null,
            "kind": "Defer",
            "label": "RelayServerValuesTestPluralDeferredQuery$defer$later",
            "selections": [
              {
                "kind": "InlineFragment",
                "selections": [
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
                  }
                ],
                "type": "User",
                "abstractKey": null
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
        "storageKey": "nodes(ids:[\"2\"])"
      }
    ]
  },
  "params": {
    "cacheID": "0eb9500b4e0e0197ffcdbdb4b142f4c3",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestPluralDeferredQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestPluralDeferredQuery {\n  nodes(ids: [\"2\"]) {\n    __typename\n    ...RelayServerValuesTestPlural_users @defer(label: \"RelayServerValuesTestPluralDeferredQuery$defer$later\")\n    id\n  }\n}\n\nfragment RelayServerValuesTestLength on User {\n  name\n}\n\nfragment RelayServerValuesTestPlural_users on User {\n  ...RelayServerValuesTestLength\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "b399bccb74e0f37b",
        "normalizationFragment": require('./RelayServerValuesTestLength$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestLength.graphql'),
        "resolverExportName": "serverValuesTestLength",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "Int"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "ef435e910db36b6a78823474cae6c4f4";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestPluralDeferredQuery$variables,
  RelayServerValuesTestPluralDeferredQuery$data,
>*/);
