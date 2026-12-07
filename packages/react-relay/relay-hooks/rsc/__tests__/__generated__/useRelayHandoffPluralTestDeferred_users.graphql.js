/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<2f75fd2498341442dc0806088ed38a29>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { useRelayHandoffPluralTestLastNames_users$fragmentType } from "./useRelayHandoffPluralTestLastNames_users.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type useRelayHandoffPluralTestDeferred_users$fragmentType: FragmentType;
export type useRelayHandoffPluralTestDeferred_users$data = ReadonlyArray<{
  readonly name: ?string,
  readonly $fragmentSpreads: useRelayHandoffPluralTestLastNames_users$fragmentType,
  readonly $fragmentType: useRelayHandoffPluralTestDeferred_users$fragmentType,
}>;
export type useRelayHandoffPluralTestDeferred_users$key = ReadonlyArray<{
  readonly $data?: useRelayHandoffPluralTestDeferred_users$data,
  readonly $fragmentSpreads: useRelayHandoffPluralTestDeferred_users$fragmentType,
  ...
}>;
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "useRelayHandoffPluralTestDeferred_users",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "kind": "Defer",
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "useRelayHandoffPluralTestLastNames_users"
        }
      ]
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "5ca25fb147a89506d8d9b22365f6a971";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useRelayHandoffPluralTestDeferred_users$fragmentType,
  useRelayHandoffPluralTestDeferred_users$data,
>*/);
