/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<acf169393ebe82045f09e5e5361a66c9>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestDeferredQuery$variables = {};
export type RelayServerValuesTestDeferredQuery$data = {
  readonly me: ?{
    readonly value: ?string,
  },
};
export type RelayServerValuesTestDeferredQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestDeferredQuery$data,
  variables: RelayServerValuesTestDeferredQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestDeferredQuery",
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
            "alias": "value",
            "args": null,
            "kind": "ScalarField",
            "name": "serverValue$9ea409674d21a2b1",
            "storageKey": null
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
    "name": "RelayServerValuesTestDeferredQuery",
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
            "fragment": require('./RelayServerValuesTestDeferred$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:29:RelayServerValuesTestDeferred:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:24:serverValuesTestDeferred"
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
                "copyField": "serverValue$9ea409674d21a2b1",
                "handle": "rsc",
                "key": "9ea409674d21a2b1",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "9ea409674d21a2b1"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "value"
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
    "cacheID": "ccaa9ed9ae67a082a085da422dcd0000",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestDeferredQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestDeferredQuery {\n  me {\n    ...RelayServerValuesTestDeferred\n    id\n  }\n}\n\nfragment RelayServerValuesTestDeferred on User {\n  name\n  ...RelayServerValuesTestDeferredInline @defer(label: \"RelayServerValuesTestDeferred$defer$lastName\")\n}\n\nfragment RelayServerValuesTestDeferredInline on User {\n  lastName\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "9ea409674d21a2b1",
        "normalizationFragment": require('./RelayServerValuesTestDeferred$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestDeferred.graphql'),
        "resolverExportName": "serverValuesTestDeferred",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "9cd745915be5e2283493f5bc63e1dac9";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestDeferredQuery$variables,
  RelayServerValuesTestDeferredQuery$data,
>*/);
