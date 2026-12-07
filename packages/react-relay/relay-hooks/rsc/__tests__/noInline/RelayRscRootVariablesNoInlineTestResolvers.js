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

import type {RelayRscRootVariablesNoInlineTestArgumentPanel_user$key} from './__generated__/RelayRscRootVariablesNoInlineTestArgumentPanel_user.graphql';
import type {RelayRscRootVariablesNoInlineTestProvidedPanel_user$key} from './__generated__/RelayRscRootVariablesNoInlineTestProvidedPanel_user.graphql';

const {graphql} = require('relay-runtime');

/**
 * @relayField User.rootVariablesNoInlineArgumentPanel: RelayRscValue
 * @rootFragment RelayRscRootVariablesNoInlineTestArgumentPanel_user
 */
const argumentPanelFragment = graphql`
  fragment RelayRscRootVariablesNoInlineTestArgumentPanel_user on User
  @argumentDefinitions(scale: {type: "[Int]"})
  @server {
    local: profilePicture(size: $scale) {
      uri
    }
    ...RelayRscRootVariablesNoInlineTestArgumentCard_user @alias(as: "card")
  }
`;

// Reads the root variable `$scale`.
graphql`
  fragment RelayRscRootVariablesNoInlineTestArgumentCard_user on User {
    global: profilePicture(size: $scale) {
      uri
    }
  }
`;

/**
 * @relayField User.rootVariablesNoInlineProvidedPanel: RelayRscValue
 * @rootFragment RelayRscRootVariablesNoInlineTestProvidedPanel_user
 */
const providedPanelFragment = graphql`
  fragment RelayRscRootVariablesNoInlineTestProvidedPanel_user on User
  @argumentDefinitions(
    scale: {
      type: "[Int]"
      provider: "./RelayRscRootVariablesNoInlineTestScale.relayprovider"
    }
  )
  @server {
    local: profilePicture(size: $scale) {
      uri
    }
    ...RelayRscRootVariablesNoInlineTestProvidedCard_user @alias(as: "card")
  }
`;

// Reads the root variable `$scale`.
graphql`
  fragment RelayRscRootVariablesNoInlineTestProvidedCard_user on User {
    global: profilePicture(size: $scale) {
      uri
    }
  }
`;

// Never rendered here: the tests read what their root fragments read.
function RootVariablesNoInlineArgumentPanel(props: {
  user: RelayRscRootVariablesNoInlineTestArgumentPanel_user$key,
  args: {},
}): null {
  void argumentPanelFragment;
  return null;
}

function RootVariablesNoInlineProvidedPanel(props: {
  user: RelayRscRootVariablesNoInlineTestProvidedPanel_user$key,
  args: {},
}): null {
  void providedPanelFragment;
  return null;
}

module.exports = {
  RootVariablesNoInlineArgumentPanel,
  RootVariablesNoInlineProvidedPanel,
};
