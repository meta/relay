/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 * @format
 * @oncall relay
 * @jest-environment jsdom
 */

'use strict';

import type {RelayHandoffChunk} from '../RelayHandoff';
import type {useRelayHandoffTestStream_user$key} from './__generated__/useRelayHandoffTestStream_user.graphql';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';
import type {EnvironmentConfig} from 'relay-runtime/store/RelayModernEnvironment';

const {installRelayHandoff} = require('../../../rsc-client_EXPERIMENTAL');
const RelayEnvironmentProvider = require('../../RelayEnvironmentProvider');
const useFragment = require('../../useFragment');
const {getRelayHandoff} = require('../RelayHandoff');
const serverQuery = require('../serverQuery');
const StreamFragment = require('./__generated__/useRelayHandoffTestStream_user.graphql');
const StreamQuery = require('./__generated__/useRelayHandoffTestStreamQuery.graphql');
const {handoffOptions} = require('./RelayHandoffTestUtils');
const React = require('react');
const {act} = require('react');
const {
  Environment: RelayEnvironment,
  Network,
  Observable,
  RecordSource,
  Store,
} = require('relay-runtime');

const ReactDOMClient = jest.requireActual<any>(
  ['react-dom', 'client'].join('/'),
);

declare var global: {
  IS_REACT_ACT_ENVIRONMENT?: boolean,
  document: {
    createElement: (tagName: string) => {
      innerHTML: string,
      ...
    },
    ...
  },
  ...
};

const {document} = global;

class Environment extends RelayEnvironment {
  constructor(config: EnvironmentConfig) {
    super(config);
    installRelayHandoff(this, handoffOptions);
  }
}

global.IS_REACT_ACT_ENVIRONMENT = true;

async function settleArrivedChunks(
  next: Promise<?RelayHandoffChunk>,
  holder: {...},
): Promise<void> {
  const chunk = await next;
  const property: string = 'next';
  Object.defineProperty(holder, property, {
    value: {
      then: (resolve: (next: ?RelayHandoffChunk) => void) => resolve(chunk),
    },
  });
  if (chunk != null) {
    await settleArrivedChunks(chunk.next, chunk);
  }
}

component List(user: useRelayHandoffTestStream_user$key) {
  const data = useFragment(StreamFragment, user);
  return (
    <ul>
      {(data.friends?.edges ?? []).map(edge => (
        <li key={edge?.node?.name}>{edge?.node?.name}</li>
      ))}
    </ul>
  );
}

// The server rendered `f0`; the handoff carries only its first payload.
async function serveList(): Promise<useRelayHandoffTestStream_user$key> {
  const sinks: Array<Sink<GraphQLResponse>> = [];
  const server = new Environment({
    isServer: true,
    network: Network.create(() =>
      Observable.create((sink: Sink<GraphQLResponse>) => {
        sinks.push(sink);
      }),
    ),
    store: new Store(new RecordSource()),
  });
  const result = serverQuery(server, StreamQuery, {});
  sinks[0].next({
    data: {
      me: {
        __typename: 'User',
        friends: {
          edges: [{node: {__typename: 'User', id: 'f0', name: 'f0'}}],
        },
        id: '4',
      },
    },
    extensions: {is_final: false},
  });
  const list = (await result).me?.list;
  const handoff = getRelayHandoff(list);
  if (list == null || handoff == null) {
    throw new Error('Expected a handed-off reference.');
  }
  sinks[0].complete();
  await settleArrivedChunks(handoff.next, handoff);
  return list;
}

async function hydrate(
  client: Environment,
  list: useRelayHandoffTestStream_user$key,
): Promise<{errors: Array<string>, html: () => string}> {
  const container = document.createElement('div');
  container.innerHTML = '<ul><li>f0</li></ul>';
  const errors: Array<string> = [];
  await act(async () => {
    ReactDOMClient.hydrateRoot(
      container,
      <RelayEnvironmentProvider environment={client}>
        <List user={list} />
      </RelayEnvironmentProvider>,
      {onRecoverableError: error => errors.push(String(error))},
    );
  });
  return {errors, html: () => container.innerHTML};
}

function createClient(): Environment {
  return new Environment({
    network: Network.create(() => Observable.create(() => {})),
    store: new Store(new RecordSource()),
  });
}

describe('hydrating a handed-off reference after a client write', () => {
  it('hydrates when a committed update wrote a field the root also writes', async () => {
    const list = await serveList();
    const client = createClient();
    client.commitUpdate(store => {
      store.create('f0', 'User').setValue('mutated', 'name');
    });
    const {errors, html} = await hydrate(client, list);
    // The root's payload, published during the render, overwrites it.
    expect(errors).toEqual([]);
    expect(html()).toBe('<ul><li>f0</li></ul>');
  });

  it('client-renders when an optimistic update is applied to a field the root reads', async () => {
    const list = await serveList();
    const client = createClient();
    client.applyUpdate({
      storeUpdater: store => {
        // It runs again over each payload published after it.
        (store.get('f0') ?? store.create('f0', 'User')).setValue(
          'optimistic',
          'name',
        );
      },
    });
    const {errors, html} = await hydrate(client, list);
    // Relay reads the optimistic value over the root's: React renders the
    // root on the client, with the optimistic value.
    expect(errors).toEqual([
      expect.stringContaining('Hydration failed because the server rendered'),
    ]);
    expect(html()).toBe('<ul><li>optimistic</li></ul>');
  });
});
