/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<b1fc6ee6425430fc01830fcb1589a9b3>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscStringModulesTestPanel_renderer$fragmentType: FragmentType;
export type RelayRscStringModulesTestPanel_renderer$data = {
  readonly plaintext: ?string,
  readonly $fragmentType: RelayRscStringModulesTestPanel_renderer$fragmentType,
};
export type RelayRscStringModulesTestPanel_renderer$key = {
  readonly $data?: RelayRscStringModulesTestPanel_renderer$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayRscStringModulesTestPanel_renderer$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayRscStringModulesTestPanel_renderer",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "plaintext",
      "storageKey": null
    }
  ],
  "type": "PlainUserNameRenderer",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "78cbf0b9b686bbe2bf5a34db7a8fbcfe";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscStringModulesTestPanel_renderer$fragmentType,
  RelayRscStringModulesTestPanel_renderer$data,
>*/);
