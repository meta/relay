/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<8626661ec2afbdcb39d932bbc0ff2205>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useRelayHandoffPluralTestInterface_nodes$fragmentType: FragmentType;
export type useRelayHandoffPluralTestInterface_nodes$data = ReadonlyArray<{
  readonly name?: ?string,
  readonly $fragmentType: useRelayHandoffPluralTestInterface_nodes$fragmentType,
}>;
export type useRelayHandoffPluralTestInterface_nodes$key = ReadonlyArray<{
  readonly $data?: useRelayHandoffPluralTestInterface_nodes$data,
  readonly $fragmentSpreads: useRelayHandoffPluralTestInterface_nodes$fragmentType,
  ...
}>;
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "useRelayHandoffPluralTestInterface_nodes",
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
  (node/*:: as any*/).hash = "38211e9a03da46f1afccbb836dbea2a3";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useRelayHandoffPluralTestInterface_nodes$fragmentType,
  useRelayHandoffPluralTestInterface_nodes$data,
>*/);
