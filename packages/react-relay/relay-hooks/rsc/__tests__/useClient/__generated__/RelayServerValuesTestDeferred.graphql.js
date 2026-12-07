/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<5be62329961394e1f01b6a6365099180>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayServerValuesTestDeferredInline$fragmentType } from "./RelayServerValuesTestDeferredInline.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayServerValuesTestDeferred$fragmentType: FragmentType;
export type RelayServerValuesTestDeferred$data = {
  readonly name: ?string,
  readonly $fragmentSpreads: RelayServerValuesTestDeferredInline$fragmentType,
  readonly $fragmentType: RelayServerValuesTestDeferred$fragmentType,
};
export type RelayServerValuesTestDeferred$key = {
  readonly $data?: RelayServerValuesTestDeferred$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: RelayServerValuesTestDeferred$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "RelayServerValuesTestDeferred",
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
          "kind": "InlineDataFragmentSpread",
          "name": "RelayServerValuesTestDeferredInline",
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "lastName",
              "storageKey": null
            }
          ],
          "args": null,
          "argumentDefinitions": []
        }
      ]
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "09a9ac3e0eedc8d4ae860303f11c4545";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayServerValuesTestDeferred$fragmentType,
  RelayServerValuesTestDeferred$data,
>*/);
