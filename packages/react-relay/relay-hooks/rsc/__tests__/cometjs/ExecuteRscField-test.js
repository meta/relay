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

// A GraphQL server that executes an operation itself sends the data of each
// RSC field's root fragment selection, and the field's element renders from
// it. Here, as where React's `cache` is not scoped to a request, each
// `useServerFragment` call gets an Environment of its own, so the field's
// server components find the data only through the execution that owns it.

import type {ExecuteClientOperationTestPanel_user$key} from './__generated__/ExecuteClientOperationTestPanel_user.graphql';
import type {RelayRscRootFragmentInstancesTestPhotoPanel_user$key} from './__generated__/RelayRscRootFragmentInstancesTestPhotoPanel_user.graphql';
import type {RscFieldDescriptor} from 'relay-runtime/util/RelayConcreteNode';

const {createServerEnvironment} = require('../../../../rsc_EXPERIMENTAL');
const {
  executeRscField,
} = require('../../../../rsc-graphql-server_EXPERIMENTAL');
const InstancesQuery = require('./__generated__/ExecuteClientOperationTestInstancesQuery$serverRequest.graphql');
const PanelFragment = require('./__generated__/ExecuteClientOperationTestPanel_user.graphql');
const PanelQuery = require('./__generated__/ExecuteClientOperationTestQuery$serverRequest.graphql');
const PhotoFragment = require('./__generated__/RelayRscRootFragmentInstancesTestPhoto_user.graphql');
const PhotoImageFragment = require('./__generated__/RelayRscRootFragmentInstancesTestPhotoImage_user.graphql');
const PhotoPanelFragment = require('./__generated__/RelayRscRootFragmentInstancesTestPhotoPanel_user.graphql');
const React = require('react');
const TestRenderer = require('react-test-renderer');
const {Network} = require('relay-runtime');

const {getEnvironment, useServerFragment} = createServerEnvironment({
  network: Network.create(() => {
    throw new Error('The GraphQL server executes every operation.');
  }),
});

component Panel(
  user: ExecuteClientOperationTestPanel_user$key,
  args: {greeting: ?string},
) {
  const data = useServerFragment(PanelFragment, user);
  return `${args.greeting ?? ''} ${data.name ?? ''}`;
}

component PhotoPanel(
  user: RelayRscRootFragmentInstancesTestPhotoPanel_user$key,
) {
  const panel = useServerFragment(PhotoPanelFragment, user);
  const photo = useServerFragment(PhotoFragment, panel);
  const image = useServerFragment(PhotoImageFragment, photo);
  return `${panel.name ?? ''} ${image.profilePicture?.uri ?? ''}`;
}

// The field of `request`, rendered by `exportName` of `module`.
function fieldOf(
  request: {
    readonly serverHandoff?: ?{
      readonly rsc?: ?ReadonlyArray<RscFieldDescriptor>,
      ...
    },
    ...
  },
  exportName: string,
  module: {...},
): RscFieldDescriptor {
  const field = request.serverHandoff?.rsc?.[0];
  if (field == null) {
    throw new Error('Expected an RSC field.');
  }
  return {
    ...field,
    componentExportName: exportName,
    componentModuleProvider: () => module,
    renderID: `ExecuteRscFieldTest:${exportName}`,
  };
}

async function render(node: React.Node): Promise<unknown> {
  let renderer;
  await TestRenderer.act(async () => {
    renderer = TestRenderer.create(
      <React.Suspense fallback="loading">{node}</React.Suspense>,
    );
  });
  return renderer?.toJSON();
}

describe('executeRscField', () => {
  it("renders a field from its root fragment data and its component's arguments", async () => {
    const element = executeRscField(getEnvironment(), {
      args: {greeting: 'hi'},
      data: {name: 'Ada'},
      dataID: '4',
      field: fieldOf(PanelQuery, 'Panel', {Panel}),
      typeName: 'User',
    });
    expect(await render(element)).toBe('hi Ada');
  });

  it("reads the root fragment's own arguments from the field's", async () => {
    const element = executeRscField(getEnvironment(), {
      args: {size: [32]},
      data: {
        name: 'Ada',
        profilePicture_rscd79c1567: {uri: 'pic@32'},
      },
      dataID: '4',
      field: fieldOf(InstancesQuery, 'PhotoPanel', {PhotoPanel}),
      typeName: 'User',
    });
    expect(await render(element)).toBe('Ada pic@32');
  });
});
