/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<7647f3b8a9c3f7f4da6f84a06ae62899>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useRelayHandoffPluralTestLastNames_users$fragmentType: FragmentType;
export type useRelayHandoffPluralTestLastNames_users$data = ReadonlyArray<{
  readonly lastName: ?string,
  readonly $fragmentType: useRelayHandoffPluralTestLastNames_users$fragmentType,
}>;
export type useRelayHandoffPluralTestLastNames_users$key = ReadonlyArray<{
  readonly $data?: useRelayHandoffPluralTestLastNames_users$data,
  readonly $fragmentSpreads: useRelayHandoffPluralTestLastNames_users$fragmentType,
  ...
}>;
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "useRelayHandoffPluralTestLastNames_users",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "lastName",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "9a7845e6ff1a7ab6c34ea35da0deea65";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useRelayHandoffPluralTestLastNames_users$fragmentType,
  useRelayHandoffPluralTestLastNames_users$data,
>*/);
