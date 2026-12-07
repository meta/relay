/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<fc9154210be98b69753ba89fff806831>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type serverQueryPartialTestRowDeferName_actor$fragmentType: FragmentType;
export type serverQueryPartialTestRowDeferName_actor$data = {
  readonly name: ?string,
  readonly $fragmentType: serverQueryPartialTestRowDeferName_actor$fragmentType,
};
export type serverQueryPartialTestRowDeferName_actor$key = {
  readonly $data?: serverQueryPartialTestRowDeferName_actor$data,
  readonly $fragmentSpreads: serverQueryPartialTestRowDeferName_actor$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "serverQueryPartialTestRowDeferName_actor",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "type": "Actor",
  "abstractKey": "__isActor"
};

if (__DEV__) {
  (node/*:: as any*/).hash = "4c699081efa2e32c798456d3837afa12";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  serverQueryPartialTestRowDeferName_actor$fragmentType,
  serverQueryPartialTestRowDeferName_actor$data,
>*/);
