/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<43347bf6ad828e90b1e2bf7955542040>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

// @dataDrivenDependency useRelayHandoffTestModuleStream_user.nameRenderer {"branches":{"PlainUserNameRenderer":{"component":"PlainUserNameRenderer.react","fragment":"useRelayHandoffTestModuleStreamName_name$normalization.graphql"}},"plural":false}

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { useRelayHandoffTestModuleStreamName_name$fragmentType } from "./useRelayHandoffTestModuleStreamName_name.graphql";
import type { FragmentType } from "relay-runtime";
declare export opaque type useRelayHandoffTestModuleStream_user$fragmentType: FragmentType;
export type useRelayHandoffTestModuleStream_user$data = {
  readonly nameRenderer: ?{
    readonly __fragmentPropName?: ?string,
    readonly __module_component?: ?string,
    readonly $fragmentSpreads: useRelayHandoffTestModuleStreamName_name$fragmentType,
  },
  readonly $fragmentType: useRelayHandoffTestModuleStream_user$fragmentType,
};
export type useRelayHandoffTestModuleStream_user$key = {
  readonly $data?: useRelayHandoffTestModuleStream_user$data,
  readonly $fragmentSpreads: useRelayHandoffTestModuleStream_user$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useRelayHandoffTestModuleStream_user",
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
              "documentName": "useRelayHandoffTestModuleStream_user",
              "fragmentName": "useRelayHandoffTestModuleStreamName_name",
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
  (node/*:: as any*/).hash = "d5ee7e928ad57f5e2cb91e62d3ba8259";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useRelayHandoffTestModuleStream_user$fragmentType,
  useRelayHandoffTestModuleStream_user$data,
>*/);
