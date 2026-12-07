/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<0b9dd2073759be9ef07624d2a8d4bcf7>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @dataDrivenDependency RelayRscStringModulesTest_user.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"PlainUserNameRenderer.react","fragment":"RelayRscStringModulesTestPlain_name$normalization.graphql"}},"plural":false}

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { RelayRscStringModulesTestPlain_name$fragmentType } from "./RelayRscStringModulesTestPlain_name.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type RelayRscStringModulesTest_user$fragmentType: FragmentType;
export type RelayRscStringModulesTest_user$data = {
  readonly nameRenderer: ?{
    readonly __fragmentPropName?: ?string,
    readonly __module_component?: ?string,
    readonly $fragmentSpreads: RelayRscStringModulesTestPlain_name$fragmentType,
  },
  readonly $fragmentType: RelayRscStringModulesTest_user$fragmentType,
};
export type RelayRscStringModulesTest_user$key = {
  readonly $data?: RelayRscStringModulesTest_user$data,
  readonly $fragmentSpreads: RelayRscStringModulesTest_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "RelayRscStringModulesTest_user",
  "selections": [
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "supported",
          "value": "1AwQS7"
        }
      ],
      "concreteType": null,
      "kind": "LinkedField",
      "name": "nameRenderer",
      "plural": false,
      "selections": [
        {
          "kind": "InlineFragment",
          "selections": [
            {
              "args": null,
              "documentName": "RelayRscStringModulesTest_user",
              "fragmentName": "RelayRscStringModulesTestPlain_name",
              "fragmentPropName": "name",
              "kind": "ModuleImport"
            }
          ],
          "type": "PlainUserNameRenderer",
          "abstractKey": null
        }
      ],
      "storageKey": "nameRenderer(supported:\"1AwQS7\")"
    }
  ],
  "type": "User",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "9ae0941f65b7f9c025f1f4a1991121cf";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  RelayRscStringModulesTest_user$fragmentType,
  RelayRscStringModulesTest_user$data,
>*/);
