/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<8e3766148559672aaf6610679a503f81>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestToneAQuery$variables = {};
export type RelayServerValuesTestToneAQuery$data = {
  readonly me: ?{
    readonly value: ?string,
  },
};
export type RelayServerValuesTestToneAQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestToneAQuery$data,
  variables: RelayServerValuesTestToneAQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = {
  "kind": "Literal",
  "name": "tone",
  "value": "A"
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
    "name": "RelayServerValuesTestToneAQuery",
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
            "args": (v1/*:: as any*/),
            "kind": "ScalarField",
            "name": "serverValue$45eb1b9841e82303",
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
    "name": "RelayServerValuesTestToneAQuery",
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
                    "value": "value"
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
    "cacheID": "77aed73f7997b9ad342c39ccd5cb7fce",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestToneAQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestToneAQuery {\n  me {\n    ...RelayServerValuesTestTone\n    id\n  }\n}\n\nfragment RelayServerValuesTestTone on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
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
  (node/*:: as any*/).hash = "cc416735941d32865ca6b85611166773";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestToneAQuery$variables,
  RelayServerValuesTestToneAQuery$data,
>*/);
