/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<72d6d11f34f2f9fad9760a51a0be9957>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootVariablesNoInlineTestProvidedQuery$variables = {
  scale?: ?ReadonlyArray<?number>,
};
export type RelayRscRootVariablesNoInlineTestProvidedQuery$data = {
  readonly me: ?{
    readonly panel: Node,
  },
};
export type RelayRscRootVariablesNoInlineTestProvidedQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootVariablesNoInlineTestProvidedQuery$data,
  variables: RelayRscRootVariablesNoInlineTestProvidedQuery$variables,
};
({
  "__relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider": require('../RelayRscRootVariablesNoInlineTestScale.relayprovider')
} as {
  readonly __relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider: {
    readonly get: () => ?ReadonlyArray<?number>,
  },
});
*/

var node/*: ServerRequest*/ = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scale"
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*:: as any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayRscRootVariablesNoInlineTestProvidedQuery",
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
            "alias": "panel",
            "args": null,
            "kind": "ScalarField",
            "name": "rsc$02bed851890cec6b",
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
    "argumentDefinitions": [
      (v0/*:: as any*/),
      {
        "defaultValue": null,
        "kind": "LocalArgument",
        "name": "__relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider"
      }
    ],
    "kind": "Operation",
    "name": "RelayRscRootVariablesNoInlineTestProvidedQuery",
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
            "args": [
              {
                "kind": "Literal",
                "name": "RelayRscRootVariablesNoInlineTestProvidedPanel_user$scale",
                "value": null
              }
            ],
            "fragment": require('./RelayRscRootVariablesNoInlineTestProvidedPanel_user$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:51:RelayRscRootVariablesNoInlineTestProvidedPanel_user:89:react-relay/relay-hooks/rsc/__tests__/noInline/RelayRscRootVariablesNoInlineTestResolvers:34:RootVariablesNoInlineProvidedPanel"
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
                "copyField": "rsc$02bed851890cec6b",
                "handle": "rsc",
                "key": "02bed851890cec6b",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "02bed851890cec6b"
                  },
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "panel"
                  },
                  {
                    "kind": "Literal",
                    "name": "scale",
                    "value": null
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
    "cacheID": "b8aec60d8e2e6c351165018ccaae2ada",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootVariablesNoInlineTestProvidedQuery",
    "operationKind": "query",
    "text": "query RelayRscRootVariablesNoInlineTestProvidedQuery(\n  $scale: [Int]\n  $__relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider: [Int]\n) {\n  me {\n    ...RelayRscRootVariablesNoInlineTestProvidedPanel_user\n    id\n  }\n}\n\nfragment RelayRscRootVariablesNoInlineTestProvidedCard_user on User {\n  global: profilePicture(size: $scale) {\n    uri\n  }\n}\n\nfragment RelayRscRootVariablesNoInlineTestProvidedPanel_user on User {\n  local: profilePicture(size: $__relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider) {\n    uri\n  }\n  ...RelayRscRootVariablesNoInlineTestProvidedCard_user\n}\n",
    "providedVariables": {
      "__relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider": require('../RelayRscRootVariablesNoInlineTestScale.relayprovider')
    }
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscRootVariablesNoInlineTestProvidedCard_user$normalization.graphql'),
        "fragment": require('./RelayRscRootVariablesNoInlineTestProvidedCard_user.graphql'),
        "rootVariables": [
          "scale"
        ]
      }
    ],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootVariablesNoInlineProvidedPanel",
        "componentModuleProvider": () => require('../RelayRscRootVariablesNoInlineTestResolvers'),
        "definitionID": "02bed851890cec6b",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootVariablesNoInlineTestProvidedPanel_user$normalization.graphql'),
        "readerFragment": require('./RelayRscRootVariablesNoInlineTestProvidedPanel_user.graphql'),
        "renderID": "rsc-render:v2:51:RelayRscRootVariablesNoInlineTestProvidedPanel_user:89:react-relay/relay-hooks/rsc/__tests__/noInline/RelayRscRootVariablesNoInlineTestResolvers:34:RootVariablesNoInlineProvidedPanel"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "6bc7d537c911152eb0cbc51f55d17de2";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootVariablesNoInlineTestProvidedQuery$variables,
  RelayRscRootVariablesNoInlineTestProvidedQuery$data,
>*/);
