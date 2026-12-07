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

import type {RelayRscRootFragmentInstancesTestBadge_user$key} from './__generated__/RelayRscRootFragmentInstancesTestBadge_user.graphql';
import type {RelayRscRootFragmentInstancesTestClientPanel_user$key} from './__generated__/RelayRscRootFragmentInstancesTestClientPanel_user.graphql';
import type {RelayRscRootFragmentInstancesTestNestedPanel_user$key} from './__generated__/RelayRscRootFragmentInstancesTestNestedPanel_user.graphql';
import type {RelayRscRootFragmentInstancesTestPanel_user$key} from './__generated__/RelayRscRootFragmentInstancesTestPanel_user.graphql';
import type {RelayRscRootFragmentInstancesTestPhotoPanel_user$key} from './__generated__/RelayRscRootFragmentInstancesTestPhotoPanel_user.graphql';

const {graphql} = require('relay-runtime');

/**
 * @relayField User.rootFragmentInstancesPanel: RelayRscValue
 * @rootFragment RelayRscRootFragmentInstancesTestPanel_user
 */
const panelFragment = graphql`
  fragment RelayRscRootFragmentInstancesTestPanel_user on User
  @argumentDefinitions(size: {type: "[Int]"})
  @server {
    picture: profilePicture(size: $size) {
      uri
    }
    ...RelayRscRootFragmentInstancesTestName_user @alias(as: "name")
  }
`;

graphql`
  fragment RelayRscRootFragmentInstancesTestName_user on User {
    name
  }
`;

// Never rendered here: the tests read its root fragment directly.
function RootFragmentInstancesPanel(props: {
  user: RelayRscRootFragmentInstancesTestPanel_user$key,
  args: {},
}): null {
  void panelFragment;
  return null;
}

// A reusable panel that factors its photo into a fragment it spreads with its
// argument, which spreads another in turn.

/**
 * @relayField User.rootFragmentInstancesPhotoPanel: RelayRscValue
 * @rootFragment RelayRscRootFragmentInstancesTestPhotoPanel_user
 */
const photoPanelFragment = graphql`
  fragment RelayRscRootFragmentInstancesTestPhotoPanel_user on User
  @argumentDefinitions(size: {type: "[Int]"})
  @server {
    name
    ...RelayRscRootFragmentInstancesTestPhoto_user @arguments(size: $size)
  }
`;

graphql`
  fragment RelayRscRootFragmentInstancesTestPhoto_user on User
  @argumentDefinitions(size: {type: "[Int]"})
  @server {
    ...RelayRscRootFragmentInstancesTestPhotoImage_user @arguments(width: $size)
  }
`;

graphql`
  fragment RelayRscRootFragmentInstancesTestPhotoImage_user on User
  @argumentDefinitions(width: {type: "[Int]"})
  @server {
    profilePicture(size: $width) {
      uri
    }
  }
`;

function RootFragmentInstancesPhotoPanel(props: {
  user: RelayRscRootFragmentInstancesTestPhotoPanel_user$key,
  args: {},
}): null {
  void photoPanelFragment;
  return null;
}

// A panel that hands off a client fragment with its argument.

/**
 * @relayField User.rootFragmentInstancesClientPanel: RelayRscValue
 * @rootFragment RelayRscRootFragmentInstancesTestClientPanel_user
 */
const clientPanelFragment = graphql`
  fragment RelayRscRootFragmentInstancesTestClientPanel_user on User
  @argumentDefinitions(size: {type: "[Int]"})
  @server {
    ...RelayRscRootFragmentInstancesTestClientPhoto_user
      @arguments(size: $size)
      @alias(as: "photo")
  }
`;

graphql`
  fragment RelayRscRootFragmentInstancesTestClientPhoto_user on User
  @argumentDefinitions(size: {type: "[Int]"}) {
    profilePicture(size: $size) {
      uri
    }
  }
`;

function RootFragmentInstancesClientPanel(props: {
  user: RelayRscRootFragmentInstancesTestClientPanel_user$key,
  args: {},
}): null {
  void clientPanelFragment;
  return null;
}

// A panel that selects an RSC field with its argument.

/**
 * @relayField User.rootFragmentInstancesNestedPanel: RelayRscValue
 * @rootFragment RelayRscRootFragmentInstancesTestNestedPanel_user
 */
const nestedPanelFragment = graphql`
  fragment RelayRscRootFragmentInstancesTestNestedPanel_user on User
  @argumentDefinitions(size: {type: "[Int]"})
  @server {
    rootFragmentInstancesBadge(size: $size)
  }
`;

function RootFragmentInstancesNestedPanel(props: {
  user: RelayRscRootFragmentInstancesTestNestedPanel_user$key,
  args: {},
}): null {
  void nestedPanelFragment;
  return null;
}

/**
 * @relayField User.rootFragmentInstancesBadge: RelayRscValue
 * @rootFragment RelayRscRootFragmentInstancesTestBadge_user
 */
const badgeFragment = graphql`
  fragment RelayRscRootFragmentInstancesTestBadge_user on User
  @argumentDefinitions(size: {type: "[Int]"})
  @server {
    profilePicture(size: $size) {
      uri
    }
  }
`;

function RootFragmentInstancesBadge(props: {
  user: RelayRscRootFragmentInstancesTestBadge_user$key,
  args: {},
}): null {
  void badgeFragment;
  return null;
}

module.exports = {
  RootFragmentInstancesBadge,
  RootFragmentInstancesClientPanel,
  RootFragmentInstancesNestedPanel,
  RootFragmentInstancesPanel,
  RootFragmentInstancesPhotoPanel,
};
