/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<6f789ca5ae907c2ee84a9dc1eb8e8bce>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { Node } from "react";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscStringModulesTestPlain_name$fragmentType: FragmentType;
export type RelayRscStringModulesTestPlain_name$data = {
  readonly panel: Node,
  readonly $fragmentType: RelayRscStringModulesTestPlain_name$fragmentType,
};
export type RelayRscStringModulesTestPlain_name$key = {
  readonly $data?: RelayRscStringModulesTestPlain_name$data,
  readonly $fragmentSpreads: RelayRscStringModulesTestPlain_name$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscStringModulesTestPlain_name",
  "selections": [
    {
      "alias": "panel",
      "args": null,
      "kind": "ScalarField",
      "name": "rsc$2314f4523f36eec3",
      "storageKey": null
    }
  ],
  "type": "PlainUserNameRenderer",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "f308114bc37d06740f379d76d5d9ca1c";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscStringModulesTestPlain_name$fragmentType,
  RelayRscStringModulesTestPlain_name$data,
>*/);
