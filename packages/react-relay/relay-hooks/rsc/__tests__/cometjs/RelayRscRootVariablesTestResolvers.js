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

// Relay RSC fields whose root fragments declare a variable named like the root
// variable that a client fragment they hand off reads.

import type {RelayRscRootVariablesTestArgumentPanel_user$key} from './__generated__/RelayRscRootVariablesTestArgumentPanel_user.graphql';
import type {RelayRscRootVariablesTestProvidedPanel_user$key} from './__generated__/RelayRscRootVariablesTestProvidedPanel_user.graphql';

const {graphql} = require('relay-runtime');

/**
 * @relayField User.rootVariablesArgumentPanel: RelayRscValue
 * @rootFragment RelayRscRootVariablesTestArgumentPanel_user
 */
const argumentPanelFragment = graphql`
  fragment RelayRscRootVariablesTestArgumentPanel_user on User
  @argumentDefinitions(scale: {type: "[Int]"})
  @server {
    local: profilePicture(size: $scale) {
      uri
    }
    ...RelayRscRootVariablesTestArgumentCard_user @alias(as: "card")
  }
`;

// Reads the root variable `$scale`.
graphql`
  fragment RelayRscRootVariablesTestArgumentCard_user on User {
    global: profilePicture(size: $scale) {
      uri
    }
  }
`;

/**
 * @relayField User.rootVariablesProvidedPanel: RelayRscValue
 * @rootFragment RelayRscRootVariablesTestProvidedPanel_user
 */
const providedPanelFragment = graphql`
  fragment RelayRscRootVariablesTestProvidedPanel_user on User
  @argumentDefinitions(
    scale: {
      type: "[Int]"
      provider: "./RelayRscRootVariablesTestScale.relayprovider"
    }
  )
  @server {
    local: profilePicture(size: $scale) {
      uri
    }
    ...RelayRscRootVariablesTestProvidedCard_user @alias(as: "card")
  }
`;

// Reads the root variable `$scale`.
graphql`
  fragment RelayRscRootVariablesTestProvidedCard_user on User {
    global: profilePicture(size: $scale) {
      uri
    }
  }
`;

// Never rendered here: the tests read what their root fragments read.
function RootVariablesArgumentPanel(props: {
  user: RelayRscRootVariablesTestArgumentPanel_user$key,
  args: {},
}): null {
  void argumentPanelFragment;
  return null;
}

function RootVariablesProvidedPanel(props: {
  user: RelayRscRootVariablesTestProvidedPanel_user$key,
  args: {},
}): null {
  void providedPanelFragment;
  return null;
}

module.exports = {RootVariablesArgumentPanel, RootVariablesProvidedPanel};
