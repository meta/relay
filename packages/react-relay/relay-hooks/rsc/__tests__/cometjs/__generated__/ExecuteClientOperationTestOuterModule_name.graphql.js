/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<78f19ae1ed029ecbe2656498c58acecd>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @dataDrivenDependency ExecuteClientOperationTestOuterModule_name.user.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"../RelayHandoffTestPlainRenderer.react","fragment":"ExecuteClientOperationTestPlain_name$normalization.graphql"}},"plural":false}

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { ExecuteClientOperationTestPlain_name$fragmentType } from "./ExecuteClientOperationTestPlain_name.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type ExecuteClientOperationTestOuterModule_name$fragmentType: FragmentType;
export type ExecuteClientOperationTestOuterModule_name$data = {
  readonly user: ?{
    readonly nameRenderer: ?{
      readonly __fragmentPropName?: ?string,
      readonly __module_component?: ?string,
      readonly $fragmentSpreads: ExecuteClientOperationTestPlain_name$fragmentType,
    },
  },
  readonly $fragmentType: ExecuteClientOperationTestOuterModule_name$fragmentType,
};
export type ExecuteClientOperationTestOuterModule_name$key = {
  readonly $data?: ExecuteClientOperationTestOuterModule_name$data,
  readonly $fragmentSpreads: ExecuteClientOperationTestOuterModule_name$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ExecuteClientOperationTestOuterModule_name",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "user",
      "plural": false,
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
                  "documentName": "ExecuteClientOperationTestOuterModule_name",
                  "fragmentName": "ExecuteClientOperationTestPlain_name",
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
      "storageKey": null
    }
  ],
  "type": "PlainUserNameRenderer",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "3c07bf8be5917f21e6435eb680f8886d";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  ExecuteClientOperationTestOuterModule_name$fragmentType,
  ExecuteClientOperationTestOuterModule_name$data,
>*/);
