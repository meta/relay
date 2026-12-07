/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<d2cdd9b3e6af32732815f6a8ce377fa7>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useRelayHandoffPluralTestNames_nodes$fragmentType: FragmentType;
export type useRelayHandoffPluralTestNames_nodes$data = ReadonlyArray<{
  readonly name: ?string,
  readonly profilePicture: ?{
    readonly uri: ?string,
  },
  readonly $fragmentType: useRelayHandoffPluralTestNames_nodes$fragmentType,
}>;
export type useRelayHandoffPluralTestNames_nodes$key = ReadonlyArray<{
  readonly $data?: useRelayHandoffPluralTestNames_nodes$data,
  readonly $fragmentSpreads: useRelayHandoffPluralTestNames_nodes$fragmentType,
  ...
}>;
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
    "plural": true
  },
  "name": "useRelayHandoffPluralTestNames_nodes",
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
  (node/*:: as any*/).hash = "3dbedb457281f5d368762c4ded828e89";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useRelayHandoffPluralTestNames_nodes$fragmentType,
  useRelayHandoffPluralTestNames_nodes$data,
>*/);
