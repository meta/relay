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

// A Relay RSC field on a `@module` branch's type.

import type {RelayRscStringModulesTestPanel_renderer$key} from './__generated__/RelayRscStringModulesTestPanel_renderer.graphql';

const {graphql} = require('relay-runtime');

/**
 * @relayField PlainUserNameRenderer.stringModulesTestPanel: RelayRscValue
 * @rootFragment RelayRscStringModulesTestPanel_renderer
 */
const panelFragment = graphql`
  fragment RelayRscStringModulesTestPanel_renderer on PlainUserNameRenderer
  @server {
    plaintext
  }
`;

// Never rendered here: the test inspects what the handoff sends.
function StringModulesTestPanel(props: {
  renderer: RelayRscStringModulesTestPanel_renderer$key,
  args: {},
}): null {
  void panelFragment;
  return null;
}

module.exports = {StringModulesTestPanel};
