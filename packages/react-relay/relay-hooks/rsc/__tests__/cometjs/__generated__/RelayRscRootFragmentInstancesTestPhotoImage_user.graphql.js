/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<03b4813b28006821c6fee61b6d298e39>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscRootFragmentInstancesTestPhotoImage_user$fragmentType: FragmentType;
export type RelayRscRootFragmentInstancesTestPhotoImage_user$data = {
  readonly profilePicture: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: RelayRscRootFragmentInstancesTestPhotoImage_user$fragmentType,
};
export type RelayRscRootFragmentInstancesTestPhotoImage_user$key = {
  readonly $data?: RelayRscRootFragmentInstancesTestPhotoImage_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscRootFragmentInstancesTestPhotoImage_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = (function(){
var v0 = [
  {
    "kind": "Variable",
    "name": "size",
    "variableName": "width"
  }
];
return {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "width"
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
  "name": "RelayRscRootFragmentInstancesTestPhotoImage_user",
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
  (node/*:: as any*/).hash = "ff8a08e52d54ed715726d4f304d61a71";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscRootFragmentInstancesTestPhotoImage_user$fragmentType,
  RelayRscRootFragmentInstancesTestPhotoImage_user$data,
>*/);
