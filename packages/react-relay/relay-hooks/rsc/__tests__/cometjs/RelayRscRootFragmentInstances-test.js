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

// Two selections of one Relay RSC field on one parent bind different root
// fragment arguments. The server operation reads an instance of the root
// fragment for each, so the two never share a response key, and each value's
// root fragment reads its own selection's data. This project does not enable
// `no_inline`.

import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {rootRef} = require('../../RelayRscFieldBinding');
const {
  RelayRscFieldValue,
  createRscHandlerProvider,
} = require('../../RelayRscFieldHandler');
const serverQuery = require('../../serverQuery');
const Badge = require('./__generated__/RelayRscRootFragmentInstancesTestBadge_user.graphql');
const ClientPanel = require('./__generated__/RelayRscRootFragmentInstancesTestClientPanel_user.graphql');
const ClientPhoto = require('./__generated__/RelayRscRootFragmentInstancesTestClientPhoto_user.graphql');
const NestedPanel = require('./__generated__/RelayRscRootFragmentInstancesTestNestedPanel_user.graphql');
const Panel = require('./__generated__/RelayRscRootFragmentInstancesTestPanel_user.graphql');
const Photo = require('./__generated__/RelayRscRootFragmentInstancesTestPhoto_user.graphql');
const PhotoImage = require('./__generated__/RelayRscRootFragmentInstancesTestPhotoImage_user.graphql');
const PhotoPanel = require('./__generated__/RelayRscRootFragmentInstancesTestPhotoPanel_user.graphql');
const {
  Environment,
  Network,
  Observable,
  RecordSource,
  Store,
  createOperationDescriptor,
  getFragment,
  getSelector,
  graphql,
} = require('relay-runtime');

const Query = graphql`
  query RelayRscRootFragmentInstancesTestQuery @server {
    me {
      small: rootFragmentInstancesPanel(size: [32])
      large: rootFragmentInstancesPanel(size: [128])
    }
  }
`;

const PhotoPanelQuery = graphql`
  query RelayRscRootFragmentInstancesTestPhotoPanelQuery @server {
    me {
      thumbnail: rootFragmentInstancesPhotoPanel(size: [32])
      enlarged: rootFragmentInstancesPhotoPanel(size: [128])
    }
  }
`;

const ClientPanelQuery = graphql`
  query RelayRscRootFragmentInstancesTestClientPanelQuery @server {
    me {
      thumbnail: rootFragmentInstancesClientPanel(size: [32])
      enlarged: rootFragmentInstancesClientPanel(size: [128])
    }
  }
`;

const NestedPanelQuery = graphql`
  query RelayRscRootFragmentInstancesTestNestedPanelQuery @server {
    me {
      thumbnail: rootFragmentInstancesNestedPanel(size: [32])
      enlarged: rootFragmentInstancesNestedPanel(size: [128])
    }
  }
`;

function createServer() {
  const sinks: Array<Sink<GraphQLResponse>> = [];
  const rsc = createRscHandlerProvider();
  const environment = new Environment({
    handlerProvider: rsc.handlerProvider,
    isServer: true,
    network: Network.create(() =>
      Observable.create((sink: Sink<GraphQLResponse>) => {
        sinks.push(sink);
      }),
    ),
    store: new Store(new RecordSource()),
  });
  rsc.bind(environment);
  return {environment, sinks};
}

function at(value: unknown, ...keys: ReadonlyArray<string>): unknown {
  return keys.reduce(
    (object: unknown, key) =>
      object != null && typeof object === 'object' ? object[key] : undefined,
    value,
  );
}

// What `fragment` reads in the server Store for the fragment reference `ref`,
// as the server component or client component that reads it does.
function read(
  environment: Environment,
  fragment: Parameters<typeof getFragment>[0],
  ref: unknown,
): unknown {
  const selector = getSelector(getFragment(fragment), ref);
  return selector?.kind === 'SingularReaderSelector'
    ? environment.lookup(selector).data
    : undefined;
}

describe('two selections of an RSC field with different arguments', () => {
  it("reads each selection's own root fragment data", async () => {
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, Query, {});
    // As the server answers the query text: each instance's picture under
    // its own alias.
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          name: 'Ada',
          picture_rsc114d4e3f: {uri: 'pic@128'},
          picture_rsc7838929f: {uri: 'pic@32'},
        },
      },
    });
    sinks[0].complete();
    const data = await result;
    const picture = (panel: unknown) =>
      at(
        read(environment, Panel, at(panel, 'props', 'user')),
        'picture',
        'uri',
      );
    expect(picture(data.me?.small)).toBe('pic@32');
    expect(picture(data.me?.large)).toBe('pic@128');
  });

  it('reads the data of the fragments a root fragment spreads with its argument', async () => {
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, PhotoPanelQuery, {});
    // Each instance spreads its own copy of each spread fragment, whose
    // picture has the instance's alias.
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          name: 'Ada',
          profilePicture_rsc96ba9907: {uri: 'pic@128'},
          profilePicture_rscd79c1567: {uri: 'pic@32'},
        },
      },
    });
    sinks[0].complete();
    const data = await result;
    const picture = (panel: unknown) => {
      const root = read(environment, PhotoPanel, at(panel, 'props', 'user'));
      const image = read(
        environment,
        PhotoImage,
        read(environment, Photo, root),
      );
      return at(image, 'profilePicture', 'uri');
    };
    expect(picture(data.me?.thumbnail)).toBe('pic@32');
    expect(picture(data.me?.enlarged)).toBe('pic@128');
  });

  it('reads the data of a client fragment a root fragment hands off with its argument', async () => {
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, ClientPanelQuery, {});
    // Each instance hands off its own copy of the client fragment, whose
    // picture has the instance's alias.
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          profilePicture_rsca03418ce: {uri: 'pic@128'},
          profilePicture_rsc21db6378: {uri: 'pic@32'},
        },
      },
    });
    sinks[0].complete();
    const data = await result;
    const picture = (panel: unknown) => {
      const root = read(environment, ClientPanel, at(panel, 'props', 'user'));
      const photo = read(environment, ClientPhoto, at(root, 'photo'));
      return at(photo, 'profilePicture', 'uri');
    };
    expect(picture(data.me?.thumbnail)).toBe('pic@32');
    expect(picture(data.me?.enlarged)).toBe('pic@128');
  });

  it('reads the data of an RSC field a root fragment selects with its argument', async () => {
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, NestedPanelQuery, {});
    // Each instance reads its own copy of the field's root fragment, whose
    // picture has the instance's alias.
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          profilePicture_rsc410bce22: {uri: 'pic@128'},
          profilePicture_rsc3dd921b4: {uri: 'pic@32'},
        },
      },
    });
    sinks[0].complete();
    const data = await result;
    const owner = createOperationDescriptor(NestedPanelQuery, {}).request;
    const picture = (panel: unknown) => {
      const root = read(environment, NestedPanel, at(panel, 'props', 'user'));
      // The reference its element passes to the field's component.
      const badge = at(root, 'rootFragmentInstancesBadge');
      const ref =
        badge instanceof RelayRscFieldValue ? rootRef(badge, owner).ref : null;
      return at(read(environment, Badge, ref), 'profilePicture', 'uri');
    };
    expect(picture(data.me?.thumbnail)).toBe('pic@32');
    expect(picture(data.me?.enlarged)).toBe('pic@128');
  });
});
