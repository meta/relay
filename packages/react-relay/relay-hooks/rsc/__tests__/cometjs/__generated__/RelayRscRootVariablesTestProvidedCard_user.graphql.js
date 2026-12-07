/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<9954099996e67d6294131412723dd1e9>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootVariablesTestProvidedCard_user$fragmentType: FragmentType;
export type RelayRscRootVariablesTestProvidedCard_user$data = {
  readonly global: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootVariablesTestProvidedCard_user$fragmentType,
};
export type RelayRscRootVariablesTestProvidedCard_user$key = {
  readonly $data?: RelayRscRootVariablesTestProvidedCard_user$data,
  readonly $fragmentSpreads: RelayRscRootVariablesTestProvidedCard_user$fragmentType,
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
  "name": "RelayRscRootVariablesTestProvidedCard_user",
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
  (node/*:: as any*/).hash = "df2a08c33f8f0db946d74688b37229f3";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootVariablesTestProvidedCard_user$fragmentType,
  RelayRscRootVariablesTestProvidedCard_user$data,
>*/);
