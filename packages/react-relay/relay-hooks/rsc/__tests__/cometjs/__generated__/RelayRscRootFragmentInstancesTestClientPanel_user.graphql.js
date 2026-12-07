/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<90888f1f696870b4203f6bb3180dd5f8>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootFragmentInstancesTestClientPhoto_user$fragmentType } from "./RelayRscRootFragmentInstancesTestClientPhoto_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestClientPanel_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestClientPanel_user$data = {
  readonly photo: {
    readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestClientPhoto_user$fragmentType,
  },
  readonly $fragmentType: RelayRscRootFragmentInstancesTestClientPanel_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestClientPanel_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestClientPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestClientPanel_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "size"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "cellReaderNode": {
      "selections": []
    },
    "serverFragment": true
  },
  "name": "RelayRscRootFragmentInstancesTestClientPanel_user",
  "selections": [
    {
      "fragment": {
        "kind": "InlineFragment",
        "selections": [
          {
            "args": [
              {
                "kind": "Variable",
                "name": "size",
                "variableName": "size"
              }
            ],
            "kind": "FragmentSpread",
            "name": "RelayRscRootFragmentInstancesTestClientPhoto_user"
          }
        ],
        "type": "User",
        "abstractKey": null
      },
      "kind": "AliasedInlineFragmentSpread",
      "name": "photo"
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "23c874c8a89b9c79312f0ced1a0ab30b";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestClientPanel_user$fragmentType,
  RelayRscRootFragmentInstancesTestClientPanel_user$data,
>*/);
