/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<588c24221356aa713c3a3b914c72b3b0>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType, Result } from "relay-runtime";
declare export opaque type serverQueryTestCatch_user$fragmentType: FragmentType;
export type serverQueryTestCatch_user$data = {
  readonly emailAddresses: ?ReadonlyArray<?string>,
  readonly lastName: Result<?string, unknown>,
  readonly username: ?string,
  readonly $fragmentType: serverQueryTestCatch_user$fragmentType,
};
export type serverQueryTestCatch_user$key = {
  readonly $data?: serverQueryTestCatch_user$data,
  readonly $serverFragment: true,
  readonly $fragmentSpreads: serverQueryTestCatch_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "serverFragment": true,
    "throwOnFieldError": true
  },
  "name": "serverQueryTestCatch_user",
  "selections": [
    {
      "kind": "CatchField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "lastName",
        "storageKey": null
      },
      "to": "RESULT"
    },
    {
      "kind": "CatchField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "username",
        "storageKey": null
      },
      "to": "NULL"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "emailAddresses",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "63aa24aed41d773566d994f93a292d5f";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryTestCatch_user$fragmentType,
  serverQueryTestCatch_user$data,
>*/);
