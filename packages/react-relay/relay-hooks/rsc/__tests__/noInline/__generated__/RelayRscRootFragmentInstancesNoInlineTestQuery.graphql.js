/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<0dfa1ad2adab33da3c80d1f295d8d3f5>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ServerQuery, ServerRequest } from 'relay-runtime';
import type { Node } from "react";
export type RelayRscRootFragmentInstancesNoInlineTestQuery$variables = {};
export type RelayRscRootFragmentInstancesNoInlineTestQuery$data = {
  readonly me: ?{
    readonly large: Node,
    readonly small: Node,
  },
};
export type RelayRscRootFragmentInstancesNoInlineTestQuery = {
  readonly $serverOperation: true,
  response: RelayRscRootFragmentInstancesNoInlineTestQuery$data,
  variables: RelayRscRootFragmentInstancesNoInlineTestQuery$variables,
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
  "value": "fbd9ff9853bd0188"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayRscRootFragmentInstancesNoInlineTestQuery",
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
            "name": "rsc$fbd9ff9853bd0188",
            "storageKey": null
          },
          {
            "alias": "large",
            "args": (v5/*:: as any*/),
            "kind": "ScalarField",
            "name": "rsc$fbd9ff9853bd0188",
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
    "name": "RelayRscRootFragmentInstancesNoInlineTestQuery",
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
                "name": "RelayRscRootFragmentInstancesNoInlineTestPanel_user$size",
                "value": (v0/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesNoInlineTestPanel_user_rsc4403c4e9$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v2/*:: as any*/),
            "rscRenderID": "rsc-render:v2:51:RelayRscRootFragmentInstancesNoInlineTestPanel_user:97:react-relay/relay-hooks/rsc/__tests__/noInline/RelayRscRootFragmentInstancesNoInlineTestResolvers:34:RootFragmentInstancesNoInlinePanel"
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
                "copyField": "rsc$fbd9ff9853bd0188",
                "handle": "rsc",
                "key": "fbd9ff9853bd0188",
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
                "name": "RelayRscRootFragmentInstancesNoInlineTestPanel_user$size",
                "value": (v3/*:: as any*/)
              }
            ],
            "fragment": require('./RelayRscRootFragmentInstancesNoInlineTestPanel_user_rsc3bc7d921$normalization.graphql'),
            "kind": "FragmentSpread",
            "skipCopy": true,
            "rscIdentityArgs": (v5/*:: as any*/),
            "rscRenderID": "rsc-render:v2:51:RelayRscRootFragmentInstancesNoInlineTestPanel_user:97:react-relay/relay-hooks/rsc/__tests__/noInline/RelayRscRootFragmentInstancesNoInlineTestResolvers:34:RootFragmentInstancesNoInlinePanel"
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
                "copyField": "rsc$fbd9ff9853bd0188",
                "handle": "rsc",
                "key": "fbd9ff9853bd0188",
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
    "cacheID": "fe3065b33a544ca837f4bc3ceb1dfd0f",
    "id": null,
    "metadata": {},
    "name": "RelayRscRootFragmentInstancesNoInlineTestQuery",
    "operationKind": "query",
    "text": "query RelayRscRootFragmentInstancesNoInlineTestQuery {\n  me {\n    ...RelayRscRootFragmentInstancesNoInlineTestPanel_user_rsc4403c4e9_8Anvp\n    ...RelayRscRootFragmentInstancesNoInlineTestPanel_user_rsc3bc7d921_3XVh3N\n    id\n  }\n}\n\nfragment RelayRscRootFragmentInstancesNoInlineTestName_user on User {\n  name\n}\n\nfragment RelayRscRootFragmentInstancesNoInlineTestPanel_user_rsc3bc7d921_3XVh3N on User {\n  picture_rsc3bc7d921: profilePicture(size: [128]) {\n    uri\n  }\n  ...RelayRscRootFragmentInstancesNoInlineTestName_user\n}\n\nfragment RelayRscRootFragmentInstancesNoInlineTestPanel_user_rsc4403c4e9_8Anvp on User {\n  picture_rsc4403c4e9: profilePicture(size: [32]) {\n    uri\n  }\n  ...RelayRscRootFragmentInstancesNoInlineTestName_user\n}\n"
  },
  "serverHandoff": {
    "clientFragments": [
      {
        "normalization": require('./RelayRscRootFragmentInstancesNoInlineTestName_user$normalization.graphql'),
        "fragment": require('./RelayRscRootFragmentInstancesNoInlineTestName_user.graphql')
      }
    ],
    "rsc": [
      {
        "componentArgumentNames": [],
        "componentExportName": "RootFragmentInstancesNoInlinePanel",
        "componentModuleProvider": () => require('../RelayRscRootFragmentInstancesNoInlineTestResolvers'),
        "definitionID": "fbd9ff9853bd0188",
        "fragmentPropName": "user",
        "normalizationFragment": require('./RelayRscRootFragmentInstancesNoInlineTestPanel_user_rsc4403c4e9$normalization.graphql'),
        "readerFragment": require('./RelayRscRootFragmentInstancesNoInlineTestPanel_user.graphql'),
        "renderID": "rsc-render:v2:51:RelayRscRootFragmentInstancesNoInlineTestPanel_user:97:react-relay/relay-hooks/rsc/__tests__/noInline/RelayRscRootFragmentInstancesNoInlineTestResolvers:34:RootFragmentInstancesNoInlinePanel"
      }
    ]
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "696533e680dbdd6743d552dadc84a568";
}

module.exports = ((node/*:: as any*/)/*:: as ServerQuery<
  RelayRscRootFragmentInstancesNoInlineTestQuery$variables,
  RelayRscRootFragmentInstancesNoInlineTestQuery$data,
>*/);
