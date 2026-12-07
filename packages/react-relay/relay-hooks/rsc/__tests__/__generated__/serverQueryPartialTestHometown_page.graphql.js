/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<31f36f523a3d1a19ed67bc95a1ef9db1>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestHometown_page$fragmentType: FragmentType;
export type serverQueryPartialTestHometown_page$data = {
  readonly name: ?string,
  readonly $fragmentType: serverQueryPartialTestHometown_page$fragmentType,
};
export type serverQueryPartialTestHometown_page$key = {
  readonly $data?: serverQueryPartialTestHometown_page$data,
  readonly $fragmentSpreads: serverQueryPartialTestHometown_page$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestHometown_page",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "type": "Page",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "39ba835e5c37810816461c8b3720c0c8";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestHometown_page$fragmentType,
  serverQueryPartialTestHometown_page$data,
>*/);
