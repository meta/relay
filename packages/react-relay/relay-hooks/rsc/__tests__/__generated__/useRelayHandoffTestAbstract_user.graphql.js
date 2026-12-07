/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<38af1a1c7e41d6544ba124f00506caae>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useRelayHandoffTestAbstract_user$fragmentType: FragmentType;
export type useRelayHandoffTestAbstract_user$data = {
  readonly nameRenderer: ?{
    readonly name?: ?string,
  },
  readonly $fragmentType: useRelayHandoffTestAbstract_user$fragmentType,
};
export type useRelayHandoffTestAbstract_user$key = {
  readonly $data?: useRelayHandoffTestAbstract_user$data,
  readonly $fragmentSpreads: useRelayHandoffTestAbstract_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useRelayHandoffTestAbstract_user",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "nameRenderer",
      "plural": false,
      "selections": [
        {
          "kind": "InlineFragment",
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "name",
              "storageKey": null
            }
          ],
          "type": "UserNameRenderable",
          "abstractKey": "__isUserNameRenderable"
        }
      ],
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "3f83862a548d3050100c6daff331123a";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useRelayHandoffTestAbstract_user$fragmentType,
  useRelayHandoffTestAbstract_user$data,
>*/);
