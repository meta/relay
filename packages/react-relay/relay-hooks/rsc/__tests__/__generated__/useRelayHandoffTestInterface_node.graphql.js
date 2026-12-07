/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<cbceb578dcb2483ac57094aab276f973>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useRelayHandoffTestInterface_node$fragmentType: FragmentType;
export type useRelayHandoffTestInterface_node$data = {
  readonly name?: ?string,
  readonly $fragmentType: useRelayHandoffTestInterface_node$fragmentType,
};
export type useRelayHandoffTestInterface_node$key = {
  readonly $data?: useRelayHandoffTestInterface_node$data,
  readonly $fragmentSpreads: useRelayHandoffTestInterface_node$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useRelayHandoffTestInterface_node",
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
      "type": "User",
      "abstractKey": null
    }
  ],
  "type": "Node",
  "abstractKey": "__isNode"
};

if (__DEV__) {
  (node/*:: as any*/).hash = "17d137c7202eff0d632270f13655b5b9";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useRelayHandoffTestInterface_node$fragmentType,
  useRelayHandoffTestInterface_node$data,
>*/);
