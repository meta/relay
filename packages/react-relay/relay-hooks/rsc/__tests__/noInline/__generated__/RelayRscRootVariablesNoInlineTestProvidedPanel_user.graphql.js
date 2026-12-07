/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<46c1b838f467467246eb707025b42178>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscRootVariablesNoInlineTestProvidedCard_user$fragmentType } from "./RelayRscRootVariablesNoInlineTestProvidedCard_user.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootVariablesNoInlineTestProvidedPanel_user$fragmentType: FragmentType;
export type RelayRscRootVariablesNoInlineTestProvidedPanel_user$data = {
  readonly card: {
    readonly $fragmentSpreads: RelayRscRootVariablesNoInlineTestProvidedCard_user$fragmentType,
  },
  readonly local: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootVariablesNoInlineTestProvidedPanel_user$fragmentType,
};
export type RelayRscRootVariablesNoInlineTestProvidedPanel_user$key = {
  readonly $data?: RelayRscRootVariablesNoInlineTestProvidedPanel_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootVariablesNoInlineTestProvidedPanel_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [
    {
      "kind": "RootArgument",
      "name": "__relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayRscRootVariablesNoInlineTestProvidedPanel_user",
  "selections": [
    {
      "alias": "local",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "__relay_internal__pv__RelayRscRootVariablesNoInlineTestScalerelayprovider"
        }
      ],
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
      "fragment": {
        "kind": "InlineFragment",
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RelayRscRootVariablesNoInlineTestProvidedCard_user"
          }
        ],
        "type": "User",
        "abstractKey": null
      },
      "kind": "AliasedInlineFragmentSpread",
      "name": "card"
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "b6283f459a2e5522420931414f89e63c";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootVariablesNoInlineTestProvidedPanel_user$fragmentType,
  RelayRscRootVariablesNoInlineTestProvidedPanel_user$data,
>*/);
