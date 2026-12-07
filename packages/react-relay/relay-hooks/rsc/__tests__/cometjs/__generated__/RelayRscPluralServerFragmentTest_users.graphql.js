/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2611aa1d52026265e37510fd25e327f5>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscPluralServerFragmentTestClient_user$fragmentType } from "./RelayRscPluralServerFragmentTestClient_user.graphql";
import type { Node } from "react";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscPluralServerFragmentTest_users$fragmentType: FragmentType;
export type RelayRscPluralServerFragmentTest_users$data = ReadonlyArray<{
  readonly client: {
    readonly $fragmentSpreads: RelayRscPluralServerFragmentTestClient_user$fragmentType,
  },
  readonly name: ?string,
  readonly profilePicture: ?{
    readonly uri: ?string,
  },
  readonly rootFragmentInstancesBadge: Node,
  readonly $fragmentType: RelayRscPluralServerFragmentTest_users$fragmentType,
}>;
export type RelayRscPluralServerFragmentTest_users$key = ReadonlyArray<{
  readonly $data?: RelayRscPluralServerFragmentTest_users$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscPluralServerFragmentTest_users$fragmentType,
  ...
}>;
*/

var node/*: ReaderFragment*/ = (function(){
var v0 = [
  {
    "kind": "Variable",
    "name": "size",
    "variableName": "size"
  }
];
return {
  "argumentDefinitions": [
    {
      "kind": "RootArgument",
      "name": "size"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "cellReaderNode": {
      "selections": [
        {
          "kind": "ScalarField",
          "name": "name"
        },
        {
          "kind": "LinkedField",
          "name": "profilePicture",
          "args": (v0/*:: as any*/),
          "selections": [
            {
              "kind": "ScalarField",
              "name": "uri"
            }
          ]
        }
      ]
    },
    "plural": true,
    "serverFragment": true
  },
  "name": "RelayRscPluralServerFragmentTest_users",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "alias": null,
      "args": (v0/*:: as any*/),
      "concreteType": "Image",
      "kind": "LinkedField",
      "name": "profilePicture",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "uri",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": "rootFragmentInstancesBadge",
      "args": [
        {
          "kind": "Literal",
          "name": "size",
          "value": [
            32
          ]
        }
      ],
      "kind": "ScalarField",
      "name": "rsc$e55a279afae1d8bd",
      "storageKey": null
    },
    {
      "fragment": {
        "kind": "InlineFragment",
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RelayRscPluralServerFragmentTestClient_user"
          }
        ],
        "type": "User",
        "abstractKey": null
      },
      "kind": "AliasedInlineFragmentSpread",
      "name": "client"
    }
  ],
  "type": "User",
  "abstractKey": null
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "e8e7b7d3f9b50894fde32920371d782a";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscPluralServerFragmentTest_users$fragmentType,
  RelayRscPluralServerFragmentTest_users$data,
>*/);
