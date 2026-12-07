/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict-local
 * @format
 * @oncall relay
 */

'use strict';

// A Relay RSC field whose root fragment reads its argument and hands off a
// client fragment.

import type {RelayRscRootFragmentInstancesNoInlineTestPanel_user$key} from './__generated__/RelayRscRootFragmentInstancesNoInlineTestPanel_user.graphql';

const {graphql} = require('relay-runtime');

/**
 * @relayField User.rootFragmentInstancesNoInlinePanel: RelayRscValue
 * @rootFragment RelayRscRootFragmentInstancesNoInlineTestPanel_user
 */
const panelFragment = graphql`
  fragment RelayRscRootFragmentInstancesNoInlineTestPanel_user on User
  @argumentDefinitions(size: {type: "[Int]"})
  @server {
    picture: profilePicture(size: $size) {
      uri
    }
    ...RelayRscRootFragmentInstancesNoInlineTestName_user @alias(as: "name")
  }
`;

graphql`
  fragment RelayRscRootFragmentInstancesNoInlineTestName_user on User {
    name
  }
`;

// Never rendered here: the tests read its root fragment directly.
function RootFragmentInstancesNoInlinePanel(props: {
  user: RelayRscRootFragmentInstancesNoInlineTestPanel_user$key,
  args: {},
}): null {
  void panelFragment;
  return null;
}

module.exports = {RootFragmentInstancesNoInlinePanel};
