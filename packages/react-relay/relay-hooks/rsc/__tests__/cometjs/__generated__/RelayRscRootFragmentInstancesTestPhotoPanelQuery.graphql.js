/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<770195b3c69865bc052641a20fe9c232>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootFragmentInstancesTestPhotoPanelQuery$variables = {};
export type RelayRscRootFragmentInstancesTestPhotoPanelQuery$data = {
  readonly me: ?{
    readonly enlarged: Node,
    readonly thumbnail: Node,
  },
};
export type RelayRscRootFragmentInstancesTestPhotoPanelQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootFragmentInstancesTestPhotoPanelQuery$data,
  variables: RelayRscRootFragmentInstancesTestPhotoPanelQuery$variables,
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
  "value": "38c111c3575d65e7"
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
    "name": "RelayRscRootFragmentInstancesTestPhotoPanelQuery",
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
            "name": "rsc$38c111c3575d65e7",
            "storageKey": null
          },
          {
            "alias": "enlarged",
            "args": (v5/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$38c111c3575d65e7",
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
    "name": "RelayRscRootFragmentInstancesTestPhotoPanelQuery",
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
                "name": "RelayRscRootFragmentInstancesTestPhotoPanel_user$size",
                "value": (v0/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestPhotoPanel_user_rscd79c1567$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v2/*:: as any*/),
            "rscRenderID": "rsc-render:v2:48:RelayRscRootFragmentInstancesTestPhotoPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:31:RootFragmentInstancesPhotoPanel"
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
                "copyField": "rsc$38c111c3575d65e7",
                "handle": "rsc",
                "key": "38c111c3575d65e7",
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
                "name": "RelayRscRootFragmentInstancesTestPhotoPanel_user$size",
                "value": (v3/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestPhotoPanel_user_rsc96ba9907$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v5/*:: as any*/),
            "rscRenderID": "rsc-render:v2:48:RelayRscRootFragmentInstancesTestPhotoPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:31:RootFragmentInstancesPhotoPanel"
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
                "copyField": "rsc$38c111c3575d65e7",
                "handle": "rsc",
                "key": "38c111c3575d65e7",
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
    "cacheID": "5fe1098c985e8d57502be3b5e0fd68a5",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootFragmentInstancesTestPhotoPanelQuery",
    "operationKind": "query",
    "text": "query RelayRscRootFragmentInstancesTestPhotoPanelQuery {\n  me {\n    ...RelayRscRootFragmentInstancesTestPhotoPanel_user_rscd79c1567_8Anvp\n    ...RelayRscRootFragmentInstancesTestPhotoPanel_user_rsc96ba9907_3XVh3N\n    id\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestPhotoImage_user_rsc96ba9907_14pmJt on User {\n  profilePicture_rsc96ba9907: profilePicture(size: [128]) {\n    uri\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestPhotoImage_user_rscd79c1567_36JgMv on User {\n  profilePicture_rscd79c1567: profilePicture(size: [32]) {\n    uri\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestPhotoPanel_user_rsc96ba9907_3XVh3N on User {\n  name\n  ...RelayRscRootFragmentInstancesTestPhoto_user_rsc96ba9907_3XVh3N\n}\n\nfragment RelayRscRootFragmentInstancesTestPhotoPanel_user_rscd79c1567_8Anvp on User {\n  name\n  ...RelayRscRootFragmentInstancesTestPhoto_user_rscd79c1567_8Anvp\n}\n\nfragment RelayRscRootFragmentInstancesTestPhoto_user_rsc96ba9907_3XVh3N on User {\n  ...RelayRscRootFragmentInstancesTestPhotoImage_user_rsc96ba9907_14pmJt\n}\n\nfragment RelayRscRootFragmentInstancesTestPhoto_user_rscd79c1567_8Anvp on User {\n  ...RelayRscRootFragmentInstancesTestPhotoImage_user_rscd79c1567_36JgMv\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootFragmentInstancesPhotoPanel",
        "componentModuleProvider": () => require('../RelayRscRootFragmentInstancesTestResolvers'),
        "definitionID": "38c111c3575d65e7",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootFragmentInstancesTestPhotoPanel_user_rscd79c1567$normalization.graphql'),
        "readerFragment": require('./RelayRscRootFragmentInstancesTestPhotoPanel_user.graphql'),
        "renderID": "rsc-render:v2:48:RelayRscRootFragmentInstancesTestPhotoPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:31:RootFragmentInstancesPhotoPanel"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "1d47430afe5bc04b81b18096be9ccded";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootFragmentInstancesTestPhotoPanelQuery$variables,
  RelayRscRootFragmentInstancesTestPhotoPanelQuery$data,
>*/);
