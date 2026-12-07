/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<e0abeddc96d5cf27bcb082ac6d71a84a>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryTestRequired_user$fragmentType: FragmentType;
export type serverQueryTestRequired_user$data = ?{
  readonly alternate_name: string,
  readonly firstName: string,
  readonly $fragmentType: serverQueryTestRequired_user$fragmentType,
};
export type serverQueryTestRequired_user$key = {
  readonly $data?: serverQueryTestRequired_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: serverQueryTestRequired_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true
  },
  "name": "serverQueryTestRequired_user",
  "selections": [
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "firstName",
        "storageKey": null
      },
      "action": "THROW"
    },
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "alternate_name",
        "storageKey": null
      },
      "action": "LOG"
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "212b414ab75552961bdc2b27d1a65504";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryTestRequired_user$fragmentType,
  serverQueryTestRequired_user$data,
>*/);
