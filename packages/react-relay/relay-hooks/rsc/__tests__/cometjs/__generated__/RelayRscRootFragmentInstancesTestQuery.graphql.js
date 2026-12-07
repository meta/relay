/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<a2e138c008d152365d478e5d3501887e>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootFragmentInstancesTestQuery$variables = {};
export type RelayRscRootFragmentInstancesTestQuery$data = {
  readonly me: ?{
    readonly large: Node,
    readonly small: Node,
  },
};
export type RelayRscRootFragmentInstancesTestQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootFragmentInstancesTestQuery$data,
  variables: RelayRscRootFragmentInstancesTestQuery$variables,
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
  "value": "2a8579f690b84fa9"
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
    "name": "RelayRscRootFragmentInstancesTestQuery",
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
            "alias": "small",
            "args": (v2/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$2a8579f690b84fa9",
            "storageKey": null
          },
          {
            "alias": "large",
            "args": (v5/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$2a8579f690b84fa9",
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
    "name": "RelayRscRootFragmentInstancesTestQuery",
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
                "name": "RelayRscRootFragmentInstancesTestPanel_user$size",
                "value": (v0/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestPanel_user_rsc7838929f$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v2/*:: as any*/),
            "rscRenderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesPanel"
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
                "copyField": "rsc$2a8579f690b84fa9",
                "handle": "rsc",
                "key": "2a8579f690b84fa9",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  (v7/*:: as any*/),
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "small"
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
                "name": "RelayRscRootFragmentInstancesTestPanel_user$size",
                "value": (v3/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesTestPanel_user_rsc114d4e3f$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v5/*:: as any*/),
            "rscRenderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesPanel"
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
                "copyField": "rsc$2a8579f690b84fa9",
                "handle": "rsc",
                "key": "2a8579f690b84fa9",
                "kind": "ScalarHandle",
                "name": "__id",
                "handleArgs": [
                  (v7/*:: as any*/),
                  {
                    "kind": "Literal",
                    "name": "__responseKey",
                    "value": "large"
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
    "cacheID": "ef15fa958b9b80966a5cb3ede31cb663",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootFragmentInstancesTestQuery",
    "operationKind": "query",
    "text": "query RelayRscRootFragmentInstancesTestQuery {\n  me {\n    ...RelayRscRootFragmentInstancesTestPanel_user_rsc7838929f_8Anvp\n    ...RelayRscRootFragmentInstancesTestPanel_user_rsc114d4e3f_3XVh3N\n    id\n  }\n}\n\nfragment RelayRscRootFragmentInstancesTestName_user on User {\n  name\n}\n\nfragment RelayRscRootFragmentInstancesTestPanel_user_rsc114d4e3f_3XVh3N on User {\n  picture_rsc114d4e3f: profilePicture(size: [128]) {\n    uri\n  }\n  ...RelayRscRootFragmentInstancesTestName_user\n}\n\nfragment RelayRscRootFragmentInstancesTestPanel_user_rsc7838929f_8Anvp on User {\n  picture_rsc7838929f: profilePicture(size: [32]) {\n    uri\n  }\n  ...RelayRscRootFragmentInstancesTestName_user\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscRootFragmentInstancesTestName_user$normalization.graphql'),
        "fragment": require('./RelayRscRootFragmentInstancesTestName_user.graphql')
      }
    ],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootFragmentInstancesPanel",
        "componentModuleProvider": () => require('../RelayRscRootFragmentInstancesTestResolvers'),
        "definitionID": "2a8579f690b84fa9",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootFragmentInstancesTestPanel_user_rsc7838929f$normalization.graphql'),
        "readerFragment": require('./RelayRscRootFragmentInstancesTestPanel_user.graphql'),
        "renderID": "rsc-render:v2:43:RelayRscRootFragmentInstancesTestPanel_user:88:react-relay/relay-hooks/rsc/__tests__/cometjs/RelayRscRootFragmentInstancesTestResolvers:26:RootFragmentInstancesPanel"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "5029df85f266e41c7a225f7c861df8e5";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootFragmentInstancesTestQuery$variables,
  RelayRscRootFragmentInstancesTestQuery$data,
>*/);
