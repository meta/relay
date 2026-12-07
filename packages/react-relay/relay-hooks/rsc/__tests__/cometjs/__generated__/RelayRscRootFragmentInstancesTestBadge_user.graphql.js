/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<c90cf402bff69e948cd3a8a460675fb4>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestBadge_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestBadge_user$data = {
  readonly profilePicture: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootFragmentInstancesTestBadge_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestBadge_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestBadge_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestBadge_user$fragmentType,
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
    "serverFragment": true
  },
  "name": "RelayRscRootFragmentInstancesTestBadge_user",
  "selections": [
    {
      "alias": null,
      "args": [
        {
          "kind": "Variable",
          "name": "size",
          "variableName": "size"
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
  (node/*:: as any*/).hash = "5e1b5ba020b5cb7a2e49179871c779e6";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestBadge_user$fragmentType,
  RelayRscRootFragmentInstancesTestBadge_user$data,
>*/);
