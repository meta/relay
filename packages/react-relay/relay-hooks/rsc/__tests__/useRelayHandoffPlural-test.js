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

import type {useRelayHandoffPluralTestDeferQuery$variables} from './__generated__/useRelayHandoffPluralTestDeferQuery.graphql';
import type {useRelayHandoffPluralTestDeferred_users$key} from './__generated__/useRelayHandoffPluralTestDeferred_users.graphql';
import type {useRelayHandoffPluralTestInterface_nodes$key} from './__generated__/useRelayHandoffPluralTestInterface_nodes.graphql';
import type {useRelayHandoffPluralTestInterfaceQuery$variables} from './__generated__/useRelayHandoffPluralTestInterfaceQuery.graphql';
import type {useRelayHandoffPluralTestLastNames_users$key} from './__generated__/useRelayHandoffPluralTestLastNames_users.graphql';
import type {useRelayHandoffPluralTestNames_nodes$key} from './__generated__/useRelayHandoffPluralTestNames_nodes.graphql';
import type {useRelayHandoffPluralTestQuery$variables} from './__generated__/useRelayHandoffPluralTestQuery.graphql';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';
import type {EnvironmentConfig} from 'relay-runtime/store/RelayModernEnvironment';

const {installRelayHandoff} = require('../../../rsc-client_EXPERIMENTAL');
const useFragment = require('../../useFragment');
const {getRelayHandoff} = require('../RelayHandoff');
const serverQuery = require('../serverQuery');
const {flush, handoffOptions, render} = require('./RelayHandoffTestUtils');
const React = require('react');
const TestRenderer = require('react-test-renderer');
const {
  Environment: RelayEnvironment,
  Network,
  Observable,
  RecordSource,
  Store,
  graphql,
} = require('relay-runtime');

class Environment extends RelayEnvironment {
  constructor(config: EnvironmentConfig) {
    super(config);
    installRelayHandoff(this, handoffOptions);
  }
}

// The plural client fragment is each list's only selection, so the list's
// items are its references.
const Query = graphql`
  query useRelayHandoffPluralTestQuery($ids: [ID!]) @server {
    small: nodes(ids: $ids) {
      ...useRelayHandoffPluralTestNames_nodes @arguments(size: 32)
    }
    large: nodes(ids: $ids) {
      ...useRelayHandoffPluralTestNames_nodes @arguments(size: 64)
    }
  }
`;

const NamesFragment = graphql`
  fragment useRelayHandoffPluralTestNames_nodes on User
  @relay(plural: true)
  @argumentDefinitions(size: {type: "[Int]"}) {
    name
    profilePicture(size: $size) {
      uri
    }
  }
`;

const DeferQuery = graphql`
  query useRelayHandoffPluralTestDeferQuery($ids: [ID!]) @server {
    nodes(ids: $ids) {
      ...useRelayHandoffPluralTestDeferred_users
    }
  }
`;

const DeferredFragment = graphql`
  fragment useRelayHandoffPluralTestDeferred_users on User
  @relay(plural: true) {
    name
    ...useRelayHandoffPluralTestLastNames_users @defer(label: "lastName")
  }
`;

const LastNamesFragment = graphql`
  fragment useRelayHandoffPluralTestLastNames_users on User
  @relay(plural: true) {
    lastName
  }
`;

// A plural client fragment on an interface: its split operation records that
// each item implements it (`__isNode`), as Relay's reader requires.
const InterfaceQuery = graphql`
  query useRelayHandoffPluralTestInterfaceQuery($ids: [ID!]) @server {
    nodes(ids: $ids) {
      ...useRelayHandoffPluralTestInterface_nodes
    }
  }
`;

const InterfaceFragment = graphql`
  fragment useRelayHandoffPluralTestInterface_nodes on Node
  @relay(plural: true) {
    ... on User {
      name
    }
  }
`;

component InterfaceNames(nodes: useRelayHandoffPluralTestInterface_nodes$key) {
  const data = useFragment(InterfaceFragment, nodes);
  return data.map(node => node.name ?? '').join(',');
}

component LastNames(users: useRelayHandoffPluralTestLastNames_users$key) {
  const data = useFragment(LastNamesFragment, users);
  return data.map(user => user.lastName ?? '').join(',');
}

component FullNames(users: useRelayHandoffPluralTestDeferred_users$key) {
  const data = useFragment(DeferredFragment, users);
  return (
    <>
      {data.map(user => user.name ?? '').join(',')}
      <React.Suspense fallback="later">
        <LastNames users={data} />
      </React.Suspense>
    </>
  );
}

component Names(nodes: useRelayHandoffPluralTestNames_nodes$key) {
  const data = useFragment(NamesFragment, nodes);
  return data
    .map(node => `${node.name ?? ''} ${node.profilePicture?.uri ?? ''}`)
    .join(',');
}

const user = (id: string, name: string, uri: string) => ({
  __typename: 'User',
  id,
  name,
  profilePicture: {uri},
});

async function serve() {
  const sinks: Array<Sink<GraphQLResponse>> = [];
  const environment = new Environment({
    isServer: true,
    network: Network.create(() =>
      Observable.create((sink: Sink<GraphQLResponse>) => {
        sinks.push(sink);
      }),
    ),
    store: new Store(new RecordSource()),
  });
  const variables: useRelayHandoffPluralTestQuery$variables = {
    ids: ['5', '7', '6', '5'],
  };
  const result = serverQuery(environment, Query, variables);
  sinks[0].next({
    data: {
      large: [
        user('5', 'Ada', '5@64.jpg'),
        null,
        user('6', 'Grace', '6@64.jpg'),
        user('5', 'Ada', '5@64.jpg'),
      ],
      // No record for "7".
      small: [
        user('5', 'Ada', '5@32.jpg'),
        null,
        user('6', 'Grace', '6@32.jpg'),
        user('5', 'Ada', '5@32.jpg'),
      ],
    },
  });
  sinks[0].complete();
  return await result;
}

function createClient() {
  const requests: Array<string> = [];
  const environment = new Environment({
    network: Network.create(params => {
      requests.push(params.name);
      return Observable.create(() => {});
    }),
    store: new Store(new RecordSource(), {gcReleaseBufferSize: 0}),
  });
  return {environment, requests};
}

describe('a handed-off plural client fragment', () => {
  it('is the list of its items, in order, with null items and one root per record and arguments', async () => {
    const {large, small} = await serve();
    if (small == null || large == null) {
      throw new Error('Expected both lists.');
    }
    expect(small.length).toBe(4);
    expect(small[1]).toBe(null);
    const handoffs = small.map(item => getRelayHandoff(item));
    expect(handoffs[0]).not.toBe(null);
    expect(handoffs[2]).not.toBe(null);
    // A record the list repeats is one root: its data is the same.
    expect(handoffs[3]).toBe(handoffs[0]);
    expect(handoffs[2]).not.toBe(handoffs[0]);
    // The same record with other arguments is another root.
    expect(getRelayHandoff(large[0])).not.toBe(handoffs[0]);
    expect(handoffs[0]?.variables).toEqual({
      useRelayHandoffPluralTestNames_nodes$size: 32,
    });
    expect(getRelayHandoff(large[0])?.variables).toEqual({
      useRelayHandoffPluralTestNames_nodes$size: 64,
    });
  });

  it('is read by useFragment on the client, with no request, as Relay reads a plural fragment', async () => {
    const {large, small} = await serve();
    const client = createClient();
    const executeWithSource = jest.spyOn(
      client.environment,
      'executeWithSource',
    );
    // Flow's `useFragment` types take no null items, so the lists here leave
    // out theirs, which Relay's plural read skips (`getPluralSelector`). The
    // e2e fixture `server-query-plural-client-fragment`, in TypeScript, reads
    // a list with its null item.
    const renderer = render(
      client.environment,
      <>
        <Names nodes={(small ?? []).filter(Boolean)} />
        {'|'}
        <Names nodes={(large ?? []).filter(Boolean)} />
      </>,
    );
    expect(renderer.toJSON()).toEqual([
      'Ada 5@32.jpg,Grace 6@32.jpg,Ada 5@32.jpg',
      '|',
      'Ada 5@64.jpg,Grace 6@64.jpg,Ada 5@64.jpg',
    ]);
    expect(client.requests).toEqual([]);
    // One root per record and arguments.
    expect(executeWithSource).toHaveBeenCalledTimes(4);
  });

  it("waits for every item's deferred data, whichever item's arrives first", async () => {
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
    const variables: useRelayHandoffPluralTestDeferQuery$variables = {
      ids: ['5', '6'],
    };
    const result = serverQuery(server, DeferQuery, variables);
    sinks[0].next({
      data: {
        nodes: [
          {__typename: 'User', id: '5', name: 'Ada'},
          {__typename: 'User', id: '6', name: 'Grace'},
        ],
      },
      extensions: {is_final: false},
    });
    const {nodes} = await result;
    const client = createClient();
    const renderer = render(
      client.environment,
      <FullNames users={(nodes ?? []).filter(Boolean)} />,
    );
    expect(renderer.toJSON()).toEqual(['Ada,Grace', 'later']);
    const label = 'useRelayHandoffPluralTestDeferred_users$defer$lastName';
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: {id: '5', lastName: 'Lovelace'},
        extensions: {is_final: false},
        label,
        path: ['nodes', 0],
      });
      await flush();
    });
    // The first item has all its data; the second does not yet.
    expect(renderer.toJSON()).toEqual(['Ada,Grace', 'later']);
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: {id: '6', lastName: 'Hopper'},
        label,
        path: ['nodes', 1],
      });
      sinks[0].complete();
      await flush();
    });
    expect(renderer.toJSON()).toEqual(['Ada,Grace', 'Lovelace,Hopper']);
  });
  it('is read on the client when its type is an interface', async () => {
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
    const variables: useRelayHandoffPluralTestInterfaceQuery$variables = {
      ids: ['5', '6'],
    };
    const result = serverQuery(server, InterfaceQuery, variables);
    sinks[0].next({
      data: {
        nodes: [
          {__isNode: 'User', __typename: 'User', id: '5', name: 'Ada'},
          {__isNode: 'User', __typename: 'User', id: '6', name: 'Grace'},
        ],
      },
    });
    sinks[0].complete();
    const {nodes} = await result;
    const client = createClient();
    const renderer = render(
      client.environment,
      <InterfaceNames nodes={(nodes ?? []).filter(Boolean)} />,
    );
    expect(renderer.toJSON()).toBe('Ada,Grace');
  });
});
