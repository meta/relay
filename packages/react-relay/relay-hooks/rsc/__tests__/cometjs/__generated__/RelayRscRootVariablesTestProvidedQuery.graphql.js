/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<15fe4b215103886f4104d3aab0717b55>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootVariablesTestProvidedQuery$variables = {
  scale?: ?ReadonlyArray<?number>,
};
export type RelayRscRootVariablesTestProvidedQuery$data = {
  readonly me: ?{
    readonly panel: Node,
  },
};
export type RelayRscRootVariablesTestProvidedQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootVariablesTestProvidedQuery$data,
  variables: RelayRscRootVariablesTestProvidedQuery$variables,
};
({
  "__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider": require('../RelayRscRootVariablesTestScale.relayprovider')
} as {
  readonly __relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider: {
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
    "metadata": {
      "cellReaderNode": {
        "selections": [
          {
            "kind": "LinkedField",
            "name": "me",
            "selections": []
          }
        ]
      }
    },
    "name": "RelayRscRootVariablesTestProvidedQuery",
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
            "name": "rsc$d2877647c0947dc6",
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
        "name": "__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider"
      }
    ],
    "kind": "Operation",
    "name": "RelayRscRootVariablesTestProvidedQuery",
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
                "name": "RelayRscRootVariablesTestProvidedPanel_user$scale",
                "value": null
              }
            ],
            "fragment": require('./RelayRscRootVariablesTestProvidedPanel_user$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": null,
            "rscRenderID": "rsc-render:v2:43:RelayRscRootVariablesTestProvidedPanel_user:80:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootVariablesTestResolvers:26:RootVariablesProvidedPanel"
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
                "copyField": "rsc$d2877647c0947dc6",
                "handle": "rsc",
                "key": "d2877647c0947dc6",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  {
                    "kind": "Literal",
                    "name": "__definitionID",
                    "value": "d2877647c0947dc6"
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
    "cacheID": "406635822543911654309f3f87b22b04",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootVariablesTestProvidedQuery",
    "operationKind": "query",
    "text": "query RelayRscRootVariablesTestProvidedQuery(\n  $scale: [Int]\n  $__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider: [Int]\n) {\n  me {\n    ...RelayRscRootVariablesTestProvidedPanel_user\n    id\n  }\n}\n\nfragment RelayRscRootVariablesTestProvidedCard_user on User {\n  global: profilePicture(size: $scale) {\n    uri\n  }\n}\n\nfragment RelayRscRootVariablesTestProvidedPanel_user on User {\n  local: profilePicture(size: $__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider) {\n    uri\n  }\n  ...RelayRscRootVariablesTestProvidedCard_user\n}\n",
    "providedVariables": {
      "__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider": require('../RelayRscRootVariablesTestScale.relayprovider')
    }
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscRootVariablesTestProvidedCard_user$normalization.graphql'),
        "fragment": require('./RelayRscRootVariablesTestProvidedCard_user.graphql'),
        "rootVariables": [
          "scale"
        ]
      }
    ],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootVariablesProvidedPanel",
        "componentModuleProvider": () => require('../RelayRscRootVariablesTestResolvers'),
        "definitionID": "d2877647c0947dc6",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootVariablesTestProvidedPanel_user$normalization.graphql'),
        "readerFragment": require('./RelayRscRootVariablesTestProvidedPanel_user.graphql'),
        "renderID": "rsc-render:v2:43:RelayRscRootVariablesTestProvidedPanel_user:80:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootVariablesTestResolvers:26:RootVariablesProvidedPanel"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "d02beeae7a7bf710ae80080eeec3aeb1";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootVariablesTestProvidedQuery$variables,
  RelayRscRootVariablesTestProvidedQuery$data,
>*/);
