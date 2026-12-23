/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<97b16987edb82a6ea9b65e2a67cfb906>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscServerEnvironmentTestQuery$variables = {
  scale?: ?ReadonlyArray<?number>,
};
export type RelayRscServerEnvironmentTestQuery$data = {
  readonly me: ?{
    readonly panel: Node,
  },
};
export type RelayRscServerEnvironmentTestQuery = {
  readonly $serverOperation: true,
  response: RelayRscServerEnvironmentTestQuery$data,
  variables: RelayRscServerEnvironmentTestQuery$variables,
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
    "name": "RelayRscServerEnvironmentTestQuery",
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
    "name": "RelayRscServerEnvironmentTestQuery",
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
    "cacheID": "a048bf03acdd9afa26a8834de5f77689",
    "id": null,
    "metadata": {},
    "name": "RelayRscServerEnvironmentTestQuery",
    "operationKind": "query",
    "text": "query RelayRscServerEnvironmentTestQuery(\n  $scale: [Int]\n  $__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider: [Int]\n) {\n  me {\n    ...RelayRscRootVariablesTestProvidedPanel_user\n    id\n  }\n}\n\nfragment RelayRscRootVariablesTestProvidedCard_user on User {\n  global: profilePicture(size: $scale) {\n    uri\n  }\n}\n\nfragment RelayRscRootVariablesTestProvidedPanel_user on User {\n  local: profilePicture(size: $__relay_internal__pv__RelayRscRootVariablesTestScalerelayprovider) {\n    uri\n  }\n  ...RelayRscRootVariablesTestProvidedCard_user\n}\n",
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
  (node/*:: as any*/).hash = "c02064281b9591171ba11e4883b9f320";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscServerEnvironmentTestQuery$variables,
  RelayRscServerEnvironmentTestQuery$data,
>*/);
