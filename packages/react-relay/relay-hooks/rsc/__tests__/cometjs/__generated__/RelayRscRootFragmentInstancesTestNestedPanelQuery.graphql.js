/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<cb549b04be6e969de3cf17b11851ab0c>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootFragmentInstancesTestNestedPanelQuery$variables = {};
export type RelayRscRootFragmentInstancesTestNestedPanelQuery$data = {
  readonly me: ?{
    readonly enlarged: Node,
    readonly thumbnail: Node,
  },
};
export type RelayRscRootFragmentInstancesTestNestedPanelQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootFragmentInstancesTestNestedPanelQuery$data,
  variables: RelayRscRootFragmentInstancesTestNestedPanelQuery$variables,
};
*/

var node/*: ServerRequest*/ = (function(){
var v0 = [
  32
],
v1 = {
  "kind": "Literal",
  "name": "size",
  "value": (v0/*:: as any*/)
},
v2 = [
  (v1/*:: as any*/)
],
v3 = [
  128
],
v4 = {
  "kind": "Literal",
  "name": "size",
  "value": (v3/*:: as any*/)
},
v5 = [
  (v4/*:: as any*/)
],
v6 = [
  "size"
],
v7 = {
  "kind": "Literal",
  "name": "__definitionID",
  "value": "c609b2275f27d21d"
};
return {
  "fragment": {
    "argumentDefinitions": [],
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
    "name": "RelayRscRootFragmentInstancesTestNestedPanelQuery",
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
            "alias": "thumbnail",
            "args": (v2/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$c609b2275f27d21d",
            "storageKey": null
          },
          {
            "alias": "enlarged",
            "args": (v5/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$c609b2275f27d21d",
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
    "name": "RelayRscRootFragmentInstancesTestNestedPanelQuery",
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
                "name": "RelayRscRootFragmentInstancesTestNestedPanel_user$size",
                "value": (v0/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestNestedPanel_user_rsc3dd921b4$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v2/*:: as any*/),
            "rscRenderID": "rsc-render:v2:49:RelayRscRootFragmentInstancesTestNestedPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:32:RootFragmentInstancesNestedPanel"
          },
          {
            "kind": "ClientExtension",
            "selections": [
              {
                "alias": null,
                "args": (v2/*:: as any*/),
                "kind": "ScalarField",
                "name": "__id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v2/*:: as any*/),
                "filters": (v6/*:: as any*/),
                "copyField": "rsc$c609b2275f27d21d",
                "handle": "rsc",
                "key": "c609b2275f27d21d",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  (v7/*:: as any*/),
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "thumbnail"
                  },
                  (v1/*:: as any*/)
                ]
              }
            ]
          },
          {
            "args": [
              {
                "kind": "Literal",
                "name": "RelayRscRootFragmentInstancesTestNestedPanel_user$size",
                "value": (v3/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestNestedPanel_user_rsc410bce22$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v5/*:: as any*/),
            "rscRenderID": "rsc-render:v2:49:RelayRscRootFragmentInstancesTestNestedPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:32:RootFragmentInstancesNestedPanel"
          },
          {
            "kind": "ClientExtension",
            "selections": [
              {
                "alias": null,
                "args": (v5/*:: as any*/),
                "kind": "ScalarField",
                "name": "__id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v5/*:: as any*/),
                "filters": (v6/*:: as any*/),
                "copyField": "rsc$c609b2275f27d21d",
                "handle": "rsc",
                "key": "c609b2275f27d21d",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  (v7/*:: as any*/),
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "enlarged"
                  },
                  (v4/*:: as any*/)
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
    "cacheID": "e68b88ed940dc4207a69ca450b337f74",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootFragmentInstancesTestNestedPanelQuery",
    "operationKind": "query",
    "text": "query RelayRscRootFragmentInstancesTestNestedPanelQuery {\n  me {\n    ...RelayRscRootFragmentInstancesTestNestedPanel_user_rsc3dd921b4_8Anvp\n    ...RelayRscRootFragmentInstancesTestNestedPanel_user_rsc410bce22_3XVh3N\n    id\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestBadge_user_rsc3dd921b4_8Anvp on User {\n  profilePicture_rsc3dd921b4: profilePicture(size: [32]) {\n    uri\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestBadge_user_rsc410bce22_3XVh3N on User {\n  profilePicture_rsc410bce22: profilePicture(size: [128]) {\n    uri\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestNestedPanel_user_rsc3dd921b4_8Anvp on User {\n  ...RelayRscRootFragmentInstancesTestBadge_user_rsc3dd921b4_8Anvp\n}\n\nfragment RelayRscRootFragmentInstancesTestNestedPanel_user_rsc410bce22_3XVh3N on User {\n  ...RelayRscRootFragmentInstancesTestBadge_user_rsc410bce22_3XVh3N\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootFragmentInstancesNestedPanel",
        "componentModuleProvider": () => require('../RelayRscRootFragmentInstancesTestResolvers'),
        "definitionID": "c609b2275f27d21d",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootFragmentInstancesTestNestedPanel_user_rsc3dd921b4$normalization.graphql'),
        "readerFragment": require('./RelayRscRootFragmentInstancesTestNestedPanel_user.graphql'),
        "renderID": "rsc-render:v2:49:RelayRscRootFragmentInstancesTestNestedPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:32:RootFragmentInstancesNestedPanel"
      },
      {
        "componentArgumentNames": [],
        "componentExportName": "RootFragmentInstancesBadge",
        "componentModuleProvider": () => require('../RelayRscRootFragmentInstancesTestResolvers'),
        "definitionID": "e55a279afae1d8bd",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootFragmentInstancesTestBadge_user_rsc3dd921b4$normalization.graphql'),
        "readerFragment": require('./RelayRscRootFragmentInstancesTestBadge_user.graphql'),
        "renderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestBadge_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesBadge"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "be42d05bc1f86fb97efe6d8ba3c6109e";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootFragmentInstancesTestNestedPanelQuery$variables,
  RelayRscRootFragmentInstancesTestNestedPanelQuery$data,
>*/);
