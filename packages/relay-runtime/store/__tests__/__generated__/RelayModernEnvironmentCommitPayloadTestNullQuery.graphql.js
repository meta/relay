/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<285d912c579a5a29931210eb6787bb0b>>
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

'use strict';

/*::
import type { ConcreteRequest, Query } from 'relay-runtime';
export type RelayModernEnvironmentCommitPayloadTestNullQuery$variables = {
  size?: ?ReadonlyArray<?number>,
};
export type RelayModernEnvironmentCommitPayloadTestNullQuery$data = {
  readonly me: ?{
    readonly literal: ?{
      readonly uri: ?string,
    },
    readonly omitted: ?{
      readonly uri: ?string,
    },
    readonly variable: ?{
      readonly uri: ?string,
    },
  },
};
export type RelayModernEnvironmentCommitPayloadTestNullQuery = {
  response: RelayModernEnvironmentCommitPayloadTestNullQuery$data,
  variables: RelayModernEnvironmentCommitPayloadTestNullQuery$variables,
};
*/

var node/*: ConcreteRequest*/ = (function(){
var v0 = [
  {
    "defaultValue": [
      32
    ],
    "kind": "LocalArgument",
    "name": "size"
  }
],
v1 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "uri",
    "storageKey": null
  }
],
v2 = {
  "alias": "omitted",
  "args": null,
  "concreteType": "Image",
  "kind": "LinkedField",
  "name": "profilePicture",
  "plural": false,
  "selections": (v1/*:: as any*/),
  "storageKey": null
},
v3 = {
  "alias": "literal",
  "args": [
    {
      "kind": "Literal",
      "name": "size",
      "value": null
    }
  ],
  "concreteType": "Image",
  "kind": "LinkedField",
  "name": "profilePicture",
  "plural": false,
  "selections": (v1/*:: as any*/),
  "storageKey": "profilePicture(size:null)"
},
v4 = {
  "alias": "variable",
  "args": [
    {
      "kind": "Variable",
      "name": "size",
      "variableName": "size"
    }
  ],
  "concreteType": "Image",
  "kind": "LinkedField",
  "name": "profilePicture",
  "plural": false,
  "selections": (v1/*:: as any*/),
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "RelayModernEnvironmentCommitPayloadTestNullQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "RelayModernEnvironmentCommitPayloadTestNullQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "me",
        "plural": false,
        "selections": [
          (v2/*:: as any*/),
          (v3/*:: as any*/),
          (v4/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "a8654e5deca19f2b533bbc7e247e4070",
    "id": null,
    "metadata": {},
    "name": "RelayModernEnvironmentCommitPayloadTestNullQuery",
    "operationKind": "query",
    "text": "query RelayModernEnvironmentCommitPayloadTestNullQuery(\n  $size: [Int] = [32]\n) {\n  me {\n    omitted: profilePicture {\n      uri\n    }\n    literal: profilePicture(size: null) {\n      uri\n    }\n    variable: profilePicture(size: $size) {\n      uri\n    }\n    id\n  }\n}\n"
  }
};
})();

if (__DEV__) {
  (node/*:: as any*/).hash = "d25bb0312d67005c60ee51e8428ea922";
}

module.exports = ((node/*:: as any*/)/*:: as Query<
  RelayModernEnvironmentCommitPayloadTestNullQuery$variables,
  RelayModernEnvironmentCommitPayloadTestNullQuery$data,
>*/);
