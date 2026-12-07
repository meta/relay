/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<70413887241b54fea1245f22e152f3cd>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootFragmentInstancesTestClientPanelQuery$variables = {};
export type RelayRscRootFragmentInstancesTestClientPanelQuery$data = {
  readonly me: ?{
    readonly enlarged: Node,
    readonly thumbnail: Node,
  },
};
export type RelayRscRootFragmentInstancesTestClientPanelQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootFragmentInstancesTestClientPanelQuery$data,
  variables: RelayRscRootFragmentInstancesTestClientPanelQuery$variables,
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
  "value": "144000780d6c42cd"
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
    "name": "RelayRscRootFragmentInstancesTestClientPanelQuery",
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
            "name": "rsc$144000780d6c42cd",
            "storageKey": null
          },
          {
            "alias": "enlarged",
            "args": (v5/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$144000780d6c42cd",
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
    "name": "RelayRscRootFragmentInstancesTestClientPanelQuery",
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
                "name": "RelayRscRootFragmentInstancesTestClientPanel_user$size",
                "value": (v0/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestClientPanel_user_rsc21db6378$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v2/*:: as any*/),
            "rscRenderID": "rsc-render:v2:49:RelayRscRootFragmentInstancesTestClientPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:32:RootFragmentInstancesClientPanel"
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
                "copyField": "rsc$144000780d6c42cd",
                "handle": "rsc",
                "key": "144000780d6c42cd",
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
                "name": "RelayRscRootFragmentInstancesTestClientPanel_user$size",
                "value": (v3/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestClientPanel_user_rsca03418ce$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v5/*:: as any*/),
            "rscRenderID": "rsc-render:v2:49:RelayRscRootFragmentInstancesTestClientPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:32:RootFragmentInstancesClientPanel"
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
                "copyField": "rsc$144000780d6c42cd",
                "handle": "rsc",
                "key": "144000780d6c42cd",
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
    "cacheID": "f516c58e4a023a3621c69821d40bebe7",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootFragmentInstancesTestClientPanelQuery",
    "operationKind": "query",
    "text": "query RelayRscRootFragmentInstancesTestClientPanelQuery {\n  me {\n    ...RelayRscRootFragmentInstancesTestClientPanel_user_rsc21db6378_8Anvp\n    ...RelayRscRootFragmentInstancesTestClientPanel_user_rsca03418ce_3XVh3N\n    id\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestClientPanel_user_rsc21db6378_8Anvp on User {\n  ...RelayRscRootFragmentInstancesTestClientPhoto_user_rsc21db6378_8Anvp\n}\n\nfragment RelayRscRootFragmentInstancesTestClientPanel_user_rsca03418ce_3XVh3N on User {\n  ...RelayRscRootFragmentInstancesTestClientPhoto_user_rsca03418ce_3XVh3N\n}\n\nfragment RelayRscRootFragmentInstancesTestClientPhoto_user_rsc21db6378_8Anvp on User {\n  profilePicture_rsc21db6378: profilePicture(size: [32]) {\n    uri\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestClientPhoto_user_rsca03418ce_3XVh3N on User {\n  profilePicture_rsca03418ce: profilePicture(size: [128]) {\n    uri\n  }\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscRootFragmentInstancesTestClientPhoto_user$normalization.graphql'),
        "fragment": require('./RelayRscRootFragmentInstancesTestClientPhoto_user.graphql')
      }
    ],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootFragmentInstancesClientPanel",
        "componentModuleProvider": () => require('../RelayRscRootFragmentInstancesTestResolvers'),
        "definitionID": "144000780d6c42cd",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootFragmentInstancesTestClientPanel_user_rsc21db6378$normalization.graphql'),
        "readerFragment": require('./RelayRscRootFragmentInstancesTestClientPanel_user.graphql'),
        "renderID": "rsc-render:v2:49:RelayRscRootFragmentInstancesTestClientPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:32:RootFragmentInstancesClientPanel"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "f7021f1047288c2e894748706bf33471";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootFragmentInstancesTestClientPanelQuery$variables,
  RelayRscRootFragmentInstancesTestClientPanelQuery$data,
>*/);
