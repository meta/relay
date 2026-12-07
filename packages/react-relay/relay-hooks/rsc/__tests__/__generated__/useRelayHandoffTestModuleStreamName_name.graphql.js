/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<788fd81e7def2fe3ebf119a0fb9bc903>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { Fragment, ReaderFragment } from 'relay-runtime';
import type { FragmentType } from "relay-runtime";
declare export opaque type useRelayHandoffTestModuleStreamName_name$fragmentType: FragmentType;
export type useRelayHandoffTestModuleStreamName_name$data = {
  readonly user: ?{
    readonly actors: ?ReadonlyArray<?{
      readonly name: ?string,
    }>,
  },
  readonly $fragmentType: useRelayHandoffTestModuleStreamName_name$fragmentType,
};
export type useRelayHandoffTestModuleStreamName_name$key = {
  readonly $data?: useRelayHandoffTestModuleStreamName_name$data,
  readonly $fragmentSpreads: useRelayHandoffTestModuleStreamName_name$fragmentType,
  ...
};
*/

var node/*: ReaderFragment*/ = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useRelayHandoffTestModuleStreamName_name",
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
          "kind": "Stream",
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": null,
              "kind": "LinkedField",
              "name": "actors",
              "plural": true,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "name",
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ]
        }
      ],
      "storageKey": null
    }
  ],
  "type": "PlainUserNameRenderer",
  "abstractKey": null
};

if (__DEV__) {
  (node/*:: as any*/).hash = "4604783643f49d7ba910a575a62a6736";
}

module.exports = ((node/*:: as any*/)/*:: as Fragment<
  useRelayHandoffTestModuleStreamName_name$fragmentType,
  useRelayHandoffTestModuleStreamName_name$data,
>*/);
