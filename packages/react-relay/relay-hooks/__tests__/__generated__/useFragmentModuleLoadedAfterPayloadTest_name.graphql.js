/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<09d75c4b26cf182c4734a4cce7c65a0d>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useFragmentModuleLoadedAfterPayloadTest_name$fragmentType: FragmentType;
export type useFragmentModuleLoadedAfterPayloadTest_name$data = {
  readonly plaintext: ?string,
  readonly $fragmentType: useFragmentModuleLoadedAfterPayloadTest_name$fragmentType,
};
export type useFragmentModuleLoadedAfterPayloadTest_name$key = {
  readonly $data?: useFragmentModuleLoadedAfterPayloadTest_name$data,
  readonly $fragmentSpreads: useFragmentModuleLoadedAfterPayloadTest_name$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useFragmentModuleLoadedAfterPayloadTest_name",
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
  (node/*:: as any*/).hash = "debac690993d3baee28f8c348984f915";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useFragmentModuleLoadedAfterPayloadTest_name$fragmentType,
  useFragmentModuleLoadedAfterPayloadTest_name$data,
>*/);
