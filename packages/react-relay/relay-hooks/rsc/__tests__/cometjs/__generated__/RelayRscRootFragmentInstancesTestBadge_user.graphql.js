/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<b356e8e96227abd472f265e7fffdd3e4>>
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
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "size"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "cellReaderNode": {
      "selections": [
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
    "serverFragment": true
  },
  "name": "RelayRscRootFragmentInstancesTestBadge_user",
  "selections": [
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
    }
  ],
  "type": "User",
  "abstractKey": null
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "5e1b5ba020b5cb7a2e49179871c779e6";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestBadge_user$fragmentType,
  RelayRscRootFragmentInstancesTestBadge_user$data,
>*/);
