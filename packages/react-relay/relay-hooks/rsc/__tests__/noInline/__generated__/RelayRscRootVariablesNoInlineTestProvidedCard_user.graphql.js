/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<d2036cf820ab1c2ce839e9ef94062165>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootVariablesNoInlineTestProvidedCard_user$fragmentType: FragmentType;
export type RelayRscRootVariablesNoInlineTestProvidedCard_user$data = {
  readonly global: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootVariablesNoInlineTestProvidedCard_user$fragmentType,
};
export type RelayRscRootVariablesNoInlineTestProvidedCard_user$key = {
  readonly $data?: RelayRscRootVariablesNoInlineTestProvidedCard_user$data,
  readonly $fragmentSpreads: RelayRscRootVariablesNoInlineTestProvidedCard_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [
    {
      "kind": "RootArgument",
      "name": "scale"
    }
  ],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscRootVariablesNoInlineTestProvidedCard_user",
  "selections": [
    {
      "alias": "global",
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "scale"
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
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "9c97f06cf9806b456770b1ccf387179b";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootVariablesNoInlineTestProvidedCard_user$fragmentType,
  RelayRscRootVariablesNoInlineTestProvidedCard_user$data,
>*/);
