/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<0af0636ea6a64a9ec07b4a8b59437b65>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
export type RelayServerValuesTestBrokenQuery$variables = {};
export type RelayServerValuesTestBrokenQuery$data = {
  readonly me: ?{
    readonly value: ?string,
  },
};
export type RelayServerValuesTestBrokenQuery = {
  readonly $serverOperation: true,
  response: RelayServerValuesTestBrokenQuery$data,
  variables: RelayServerValuesTestBrokenQuery$variables,
};
*/

var node/*: ServerRequest*/ = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayServerValuesTestBrokenQuery",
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
            "name": "serverValue$6ec9031ed8fe7ced",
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
    "name": "RelayServerValuesTestBrokenQuery",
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
            "fragment": require('./RelayServerValuesTestBroken$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:27:RelayServerValuesTestBroken:78:react-relay/relay-hooks/rsc/__tests__/useClient/RelayServerValuesTestResolvers:22:serverValuesTestBroken"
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
                "copyField": "serverValue$6ec9031ed8fe7ced",
                "handle": "rsc",
                "key": "6ec9031ed8fe7ced",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "6ec9031ed8fe7ced"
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
    "cacheID": "d1ed3771711b95fcf709ed7d501497f3",
    "id": null,
    "metadata": {},
    "name": "RelayServerValuesTestBrokenQuery",
    "operationKind": "query",
    "text": "query RelayServerValuesTestBrokenQuery {\n  me {\n    ...RelayServerValuesTestBroken\n    id\n  }\n}\n\nfragment RelayServerValuesTestBroken on User {\n  name\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "serverValues": [
      {
        "argumentNames": [],
        "definitionID": "6ec9031ed8fe7ced",
        "normalizationFragment": require('./RelayServerValuesTestBroken$normalization.graphql'),
        "readerFragment": require('./RelayServerValuesTestBroken.graphql'),
        "resolverExportName": "serverValuesTestBroken",
        "resolverModuleProvider": () => require('../RelayServerValuesTestResolvers'),
        "valueType": "String"
      }
    ]
  }
};

if (__DEV__) {
  (node/*:: as any*/).hash = "5bccdaa13da11073e5380cc169fe91c0";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayServerValuesTestBrokenQuery$variables,
  RelayServerValuesTestBrokenQuery$data,
>*/);
