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

import type {RelayHandoffChunk} from '../RelayHandoff';
import type {ServerFragmentThenable} from '../useServerFragment';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {getRelayHandoff} = require('../RelayHandoff');
const serverQuery = require('../serverQuery');
const {readServerFragment} = require('../useServerFragment');
const {
  Environment,
  Network,
  Observable,
  RecordSource,
  Store,
  commitLocalUpdate,
  graphql,
} = require('relay-runtime');
const {
  MultiActorEnvironment,
  getActorIdentifier,
} = require('relay-runtime/multi-actor-environment');

const SpreadsQuery = graphql`
  query serverQueryPartialTestSpreadsQuery @server {
    ...serverQueryPartialTestOuter_query
    ...serverQueryPartialTestClient_query @alias(as: "client")
  }
`;

// A query that only spreads a client fragment whose list streams.
const SpreadStreamQuery = graphql`
  query serverQueryPartialTestSpreadStreamQuery @server {
    ...serverQueryPartialTestStream_query @alias(as: "client")
  }
`;

graphql`
  fragment serverQueryPartialTestStream_query on Query {
    me {
      friends(first: 10) {
        edges @stream(initial_count: 1, label: "edges") {
          node {
            name
          }
        }
      }
    }
  }
`;

// A query that spreads a client fragment whose deferred fragment's field a
// server fragment also selects: graphql-js leaves that fragment out of its
// response.
const DeduplicatedDeferQuery = graphql`
  query serverQueryPartialTestDeduplicatedDeferQuery @server {
    ...serverQueryPartialTestName_query
    ...serverQueryPartialTestDeferred_query @alias(as: "client")
  }
`;

// A client fragment whose deferred fragment has another nested in it, whose
// field the query also selects outside them: graphql-js leaves both out of a
// plain response.
const NestedDeferQuery = graphql`
  query serverQueryPartialTestNestedDeferQuery @server {
    me {
      name
      ...serverQueryPartialTestNestedDefer_user @alias(as: "client")
    }
  }
`;

graphql`
  fragment serverQueryPartialTestNestedDefer_user on User {
    ...serverQueryPartialTestNestedDeferName_user @defer(label: "name")
  }
`;

graphql`
  fragment serverQueryPartialTestNestedDeferName_user on User {
    name
    ...serverQueryPartialTestNestedDeferInner_user @defer(label: "inner")
  }
`;

graphql`
  fragment serverQueryPartialTestNestedDeferInner_user on User {
    name
  }
`;

// Two roots, on two users, whose deferred fragment is on the same record.
const RowsQuery = graphql`
  query serverQueryPartialTestRowsQuery @server {
    me {
      hometown {
        name
      }
      ...serverQueryPartialTestRow_user @alias(as: "row")
    }
    node(id: "5") {
      ... on User {
        ...serverQueryPartialTestRow_user @alias(as: "row")
      }
    }
  }
`;

graphql`
  fragment serverQueryPartialTestRow_user on User {
    hometown {
      ...serverQueryPartialTestHometown_page @defer(label: "hometown")
    }
  }
`;

graphql`
  fragment serverQueryPartialTestHometown_page on Page {
    name
  }
`;

graphql`
  fragment serverQueryPartialTestName_query on Query @server {
    me {
      name
    }
  }
`;

graphql`
  fragment serverQueryPartialTestDeferred_query on Query {
    me {
      ...serverQueryPartialTestDeferredName_user @defer(label: "name")
    }
  }
`;

graphql`
  fragment serverQueryPartialTestDeferredName_user on User {
    name
  }
`;

const OuterFragment = graphql`
  fragment serverQueryPartialTestOuter_query on Query @server {
    ...serverQueryPartialTestInner_query
  }
`;

const InnerFragment = graphql`
  fragment serverQueryPartialTestInner_query on Query @server {
    me {
      lastName
    }
  }
`;

graphql`
  fragment serverQueryPartialTestClient_query on Query {
    me {
      username
    }
  }
`;

const NameQuery = graphql`
  query serverQueryPartialTestNameQuery @server {
    me {
      name
    }
  }
`;

const StoreQuery = graphql`
  query serverQueryPartialTestStoreQuery @server {
    me {
      name
      ...serverQueryPartialTestServer_user
      ...serverQueryPartialTestClient_user @alias(as: "client")
    }
  }
`;

const ServerUserFragment = graphql`
  fragment serverQueryPartialTestServer_user on User @server {
    lastName
  }
`;

graphql`
  fragment serverQueryPartialTestClient_user on User {
    username
  }
`;

const ParentQuery = graphql`
  query serverQueryPartialTestParentQuery @server {
    me {
      ...serverQueryPartialTestParent_user
    }
  }
`;

const ParentFragment = graphql`
  fragment serverQueryPartialTestParent_user on User @server {
    name
    ...serverQueryPartialTestServer_user
  }
`;

const ChainQuery = graphql`
  query serverQueryPartialTestChainQuery @server {
    ...serverQueryPartialTestChainParent_query
  }
`;

const ChainParentFragment = graphql`
  fragment serverQueryPartialTestChainParent_query on Query @server {
    me {
      ...serverQueryPartialTestChainMiddle_user
    }
  }
`;

const ChainMiddleFragment = graphql`
  fragment serverQueryPartialTestChainMiddle_user on User @server {
    ...serverQueryPartialTestServer_user
  }
`;

const ChainDeferQuery = graphql`
  query serverQueryPartialTestChainDeferQuery @server {
    ...serverQueryPartialTestChainDeferParent_query
  }
`;

const ChainDeferParentFragment = graphql`
  fragment serverQueryPartialTestChainDeferParent_query on Query @server {
    me {
      ...serverQueryPartialTestChainDeferMiddle_user
    }
  }
`;

const ChainDeferMiddleFragment = graphql`
  fragment serverQueryPartialTestChainDeferMiddle_user on User @server {
    ...serverQueryPartialTestServer_user @defer(label: "child")
  }
`;

const RowDeferQuery = graphql`
  query serverQueryPartialTestRowDeferQuery @server {
    me {
      ...serverQueryPartialTestRowDefer_user @alias(as: "client")
    }
  }
`;

graphql`
  fragment serverQueryPartialTestRowDefer_user on User {
    actors {
      ...serverQueryPartialTestRowDeferName_actor @defer(label: "row")
    }
  }
`;

graphql`
  fragment serverQueryPartialTestRowDeferName_actor on Actor {
    name
  }
`;

const ME = {
  __typename: 'User',
  id: '4',
  lastName: 'Berg',
  name: 'Zuck',
  username: 'zuck',
};

type Tracked<T> = {
  status: 'pending' | 'fulfilled' | 'rejected',
  value: ?T,
  error: unknown,
};

function track<T>(thenable: ServerFragmentThenable<T>): Tracked<T> {
  const tracked: Tracked<T> = {error: null, status: 'pending', value: null};
  thenable.then(
    value => {
      tracked.status = 'fulfilled';
      tracked.value = value;
    },
    error => {
      tracked.status = 'rejected';
      tracked.error = error;
    },
  );
  return tracked;
}

function valueOf<T>(tracked: Tracked<T>): T {
  const value = tracked.value;
  if (tracked.status !== 'fulfilled' || value == null) {
    throw new Error(`Expected a value, the read is ${tracked.status}.`);
  }
  return value;
}

// The response a handed-off root carries, then each chunk's changes to it as
// they arrive.
function followHandoff(ref: unknown): Array<string> {
  const handoff = getRelayHandoff(ref);
  if (handoff == null) {
    throw new Error('Expected a handoff.');
  }
  const chunks = [JSON.stringify(handoff.payload) ?? ''];
  const follow = (next: Promise<?RelayHandoffChunk>): void => {
    next.then(
      chunk => {
        if (chunk == null) {
          chunks.push('end');
        } else {
          chunks.push(JSON.stringify(chunk.payload) ?? '');
          follow(chunk.next);
        }
      },
      () => {
        chunks.push('failed');
      },
    );
  };
  follow(handoff.next);
  return chunks;
}

function createServer() {
  const sinks: Array<Sink<GraphQLResponse>> = [];
  const store = new Store(new RecordSource());
  // As in `createServerEnvironment`: a request's Store keeps every record.
  store.holdGC();
  const environment = new Environment({
    isServer: true,
    network: Network.create(() =>
      Observable.create((sink: Sink<GraphQLResponse>) => {
        sinks.push(sink);
      }),
    ),
    store,
  });
  return {environment, sinks};
}

async function flush(): Promise<void> {
  for (let ii = 0; ii < 10; ii++) {
    await Promise.resolve();
  }
}

describe('serverQuery with partial availability', () => {
  it('resolves a query that only spreads fragments before its response arrives', async () => {
    const {environment, sinks} = createServer();
    const query = track(serverQuery(environment, SpreadsQuery, {}));
    await flush();
    const data = valueOf(query);
    // A fragment that only spreads another reads at once.
    const outer = track(readServerFragment(environment, OuterFragment, data));
    const inner = track(
      readServerFragment(environment, InnerFragment, valueOf(outer)),
    );
    const client = followHandoff(data.client);
    await flush();
    expect(inner.status).toBe('pending');
    // The root's data is not here yet: its first payload waits for it.
    expect(client).toEqual(['null']);

    sinks[0].next({data: {me: ME}});
    sinks[0].complete();
    await flush();
    expect(inner.value).toEqual({me: {lastName: 'Berg'}});
    expect(client).toEqual([
      'null',
      '{"data":{"me":{"username":"zuck","id":"4"}}}',
      'end',
    ]);
  });

  it('hands off the stream items of a root handed off before its data arrived', async () => {
    const {environment, sinks} = createServer();
    const query = track(serverQuery(environment, SpreadStreamQuery, {}));
    await flush();
    const client = followHandoff(valueOf(query).client);
    await flush();
    expect(client).toEqual(['null']);
    const edge = (name: string) => ({
      node: {__typename: 'User', id: name, name},
    });
    sinks[0].next({
      data: {
        me: {__typename: 'User', friends: {edges: [edge('f0')]}, id: '4'},
      },
      extensions: {is_final: false},
    });
    // The root's data is sent before the next item arrives.
    await flush();
    sinks[0].next({
      data: edge('f1'),
      label: 'serverQueryPartialTestStream_query$stream$edges',
      path: ['me', 'friends', 'edges', 1],
    });
    sinks[0].complete();
    await flush();
    // The root's data, once it arrived, and then the item its stream
    // placeholder takes.
    expect(
      client.map(chunk => (chunk === 'end' ? chunk : JSON.parse(chunk))),
    ).toEqual([
      null,
      {
        data: {
          me: {friends: {edges: [{node: {id: 'f0', name: 'f0'}}]}, id: '4'},
        },
      },
      {
        data: {node: {id: 'f1', name: 'f1'}},
        label: 'serverQueryPartialTestStream_query$stream$edges',
        path: ['me', 'friends', 'edges', 1],
      },
      'end',
    ]);
  });

  // The stream's later items, on a root its handoff sends once the root's
  // data arrived.
  async function streamItemToRoot(
    sinks: Array<Sink<GraphQLResponse>>,
    clientRef: () => unknown,
  ): Promise<Array<unknown>> {
    const edge = (name: string) => ({
      node: {__typename: 'User', id: name, name},
    });
    sinks[0].next({
      data: {
        me: {__typename: 'User', friends: {edges: [edge('f0')]}, id: '4'},
      },
      extensions: {is_final: false},
    });
    await flush();
    const client = followHandoff(clientRef());
    sinks[0].next({
      data: edge('f1'),
      label: 'serverQueryPartialTestStream_query$stream$edges',
      path: ['me', 'friends', 'edges', 1],
    });
    sinks[0].complete();
    await flush();
    // A root handed off before its data arrived starts with no payload.
    return client
      .map(chunk => (chunk === 'end' ? chunk : JSON.parse(chunk)))
      .filter(chunk => chunk != null);
  }

  const STREAMED = [
    {
      data: {
        me: {friends: {edges: [{node: {id: 'f0', name: 'f0'}}]}, id: '4'},
      },
    },
    {
      data: {node: {id: 'f1', name: 'f1'}},
      label: 'serverQueryPartialTestStream_query$stream$edges',
      path: ['me', 'friends', 'edges', 1],
    },
    'end',
  ];

  it('hands off a later stream item to the second of two server queries that share one request', async () => {
    const {environment, sinks} = createServer();
    track(serverQuery(environment, SpreadStreamQuery, {}));
    const second = track(serverQuery(environment, SpreadStreamQuery, {}));
    await flush();
    // One network request serves both.
    expect(sinks.length).toBe(1);
    expect(await streamItemToRoot(sinks, () => valueOf(second).client)).toEqual(
      STREAMED,
    );
  });

  it('hands off a later stream item in an actor environment', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const environment = new MultiActorEnvironment({
      createNetworkForActor: () =>
        Network.create(() =>
          Observable.create((sink: Sink<GraphQLResponse>) => {
            sinks.push(sink);
          }),
        ),
    }).forActor(getActorIdentifier('actor'));
    const query = track(serverQuery(environment, SpreadStreamQuery, {}));
    expect(await streamItemToRoot(sinks, () => valueOf(query).client)).toEqual(
      STREAMED,
    );
  });

  it("sends a list item's deferred fragment as soon as the server receives it", async () => {
    const {environment, sinks} = createServer();
    const query = track(serverQuery(environment, RowDeferQuery, {}));
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          actors: [
            {__typename: 'User', id: 'a1'},
            {__typename: 'User', id: 'a2'},
          ],
          id: '4',
        },
      },
      extensions: {is_final: false},
    });
    await flush();
    const client = followHandoff(valueOf(query).me?.client);
    await flush();
    // The first row's payload, while the request is still open.
    const label = 'serverQueryPartialTestRowDefer_user$defer$row';
    sinks[0].next({
      data: {__typename: 'User', id: 'a1', name: 'Ada'},
      label,
      path: ['me', 'actors', 0],
    });
    await flush();
    expect(client.length).toBe(2);
    expect(JSON.parse(client[1])).toMatchObject({
      data: {name: 'Ada'},
      label,
      path: ['actors', 0],
    });
    sinks[0].complete();
  });

  it('sends each root the deferred fragment a plain response left out, once the request ends', async () => {
    const {environment, sinks} = createServer();
    const query = track(serverQuery(environment, RowsQuery, {}));
    const hometown = {__typename: 'Page', id: 'page:1'};
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          hometown: {...hometown, name: 'Palo Alto'},
          id: '4',
        },
        node: {__typename: 'User', hometown, id: '5'},
      },
      extensions: {is_final: false},
    });
    await flush();
    const data = valueOf(query);
    const first = followHandoff(data.me?.row);
    const second = followHandoff(data.node?.row);
    await flush();
    sinks[0].complete();
    await flush();
    await flush();
    const parse = (chunks: Array<string>) =>
      chunks.map(chunk => (chunk === 'end' ? chunk : JSON.parse(chunk)));
    // Each root gets the `@defer` payload at its own placeholder.
    [first, second].forEach(chunks => {
      expect(parse(chunks).slice(-2)).toEqual([
        {
          data: {name: 'Palo Alto'},
          label: 'serverQueryPartialTestRow_user$defer$hometown',
          path: ['hometown'],
        },
        'end',
      ]);
    });
  });

  it('sends the deferred fragments a plain response left out, nested ones too, once the request ends', async () => {
    const {environment, sinks} = createServer();
    const query = track(serverQuery(environment, NestedDeferQuery, {}));
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Ada'}}});
    await flush();
    const client = followHandoff(valueOf(query).me?.client);
    await flush();
    sinks[0].complete();
    await flush();
    await flush();
    expect(
      client
        .slice(-3)
        .map(chunk => (chunk === 'end' ? chunk : JSON.parse(chunk))),
    ).toEqual([
      {
        data: {name: 'Ada'},
        label: 'serverQueryPartialTestNestedDefer_user$defer$name',
        path: [],
      },
      {
        data: {name: 'Ada'},
        label: 'serverQueryPartialTestNestedDeferName_user$defer$inner',
        path: [],
      },
      'end',
    ]);
  });

  it("sends a deferred fragment that a root's payload read again finds before the root ends", async () => {
    const {environment, sinks} = createServer();
    const query = track(serverQuery(environment, DeduplicatedDeferQuery, {}));
    await flush();
    const client = followHandoff(valueOf(query).client);
    await flush();
    expect(client).toEqual(['null']);
    // The root's payload, waiting for its data, is read again after the
    // request ended, and finds the `@defer` placeholder then.
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Ada'}}});
    sinks[0].complete();
    await flush();
    await flush();
    expect(
      client.map(chunk => (chunk === 'end' ? chunk : JSON.parse(chunk))),
    ).toEqual([
      null,
      {data: {me: {id: '4'}}},
      {
        data: {name: 'Ada'},
        label: 'serverQueryPartialTestDeferred_query$defer$name',
        path: ['me'],
      },
      'end',
    ]);
  });

  it('resolves a query whose own data an earlier query of the request wrote; its fragments wait for its response', async () => {
    const {environment, sinks} = createServer();
    const first = serverQuery(environment, NameQuery, {});
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Zuck'}}});
    sinks[0].complete();
    await first;

    const query = track(serverQuery(environment, StoreQuery, {}));
    await flush();
    const me = valueOf(query).me;
    if (me == null) {
      throw new Error('Expected me.');
    }
    expect(me.name).toBe('Zuck');
    const server = track(
      readServerFragment(environment, ServerUserFragment, me),
    );
    const client = followHandoff(me.client);
    await flush();
    expect(server.status).toBe('pending');
    expect(client).toEqual(['null']);

    sinks[1].next({data: {me: ME}});
    sinks[1].complete();
    await flush();
    expect(server.value).toEqual({lastName: 'Berg'});
    expect(client).toEqual(['null', '{"data":{"username":"zuck"}}', 'end']);
  });

  it('resolves a query once a concurrent query of the request writes its own data', async () => {
    const {environment, sinks} = createServer();
    const first = track(serverQuery(environment, NameQuery, {}));
    const second = track(serverQuery(environment, StoreQuery, {}));
    await flush();
    expect(second.status).toBe('pending');

    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Zuck'}}});
    sinks[0].complete();
    await flush();
    expect(first.status).toBe('fulfilled');
    expect(valueOf(second).me?.name).toBe('Zuck');
  });

  it('reads a fragment whose own data the Store has at once; the fragment it spreads waits', async () => {
    const {environment, sinks} = createServer();
    const first = serverQuery(environment, NameQuery, {});
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Zuck'}}});
    sinks[0].complete();
    await first;

    const query = track(serverQuery(environment, ParentQuery, {}));
    await flush();
    const me = valueOf(query).me;
    if (me == null) {
      throw new Error('Expected me.');
    }
    const parent = valueOf(
      track(readServerFragment(environment, ParentFragment, me)),
    );
    expect(parent.name).toBe('Zuck');
    const child = track(
      readServerFragment(environment, ServerUserFragment, parent),
    );
    await flush();
    expect(child.status).toBe('pending');

    sinks[1].next({data: {me: ME}});
    sinks[1].complete();
    await flush();
    expect(child.value).toEqual({lastName: 'Berg'});
  });

  it("reads a fragment that only spreads another at once on an object a parent fragment's field reached from the Store", async () => {
    const {environment, sinks} = createServer();
    const first = serverQuery(environment, NameQuery, {});
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Zuck'}}});
    sinks[0].complete();
    await first;

    const query = track(serverQuery(environment, ChainQuery, {}));
    await flush();
    const me = valueOf(
      track(
        readServerFragment(environment, ChainParentFragment, valueOf(query)),
      ),
    ).me;
    if (me == null) {
      throw new Error('Expected me.');
    }
    const middle = valueOf(
      track(readServerFragment(environment, ChainMiddleFragment, me)),
    );
    const child = track(
      readServerFragment(environment, ServerUserFragment, middle),
    );
    await flush();
    expect(child.status).toBe('pending');

    sinks[1].next({data: {me: ME}});
    sinks[1].complete();
    await flush();
    expect(child.value).toEqual({lastName: 'Berg'});
  });

  it("reads a fragment that only spreads another at once on an object a parent fragment's field reached from the first payload", async () => {
    const {environment, sinks} = createServer();
    const query = track(serverQuery(environment, ChainDeferQuery, {}));
    await flush();
    // The parent reads `me`, which the first payload brings.
    const parent = track(
      readServerFragment(environment, ChainDeferParentFragment, valueOf(query)),
    );
    sinks[0].next({
      data: {me: {__typename: 'User', id: '4'}},
      extensions: {is_final: false},
    });
    await flush();
    const me = valueOf(parent).me;
    if (me == null) {
      throw new Error('Expected me.');
    }
    const middle = valueOf(
      track(readServerFragment(environment, ChainDeferMiddleFragment, me)),
    );
    const child = track(
      readServerFragment(environment, ServerUserFragment, middle),
    );
    await flush();
    expect(child.status).toBe('pending');

    sinks[0].next({
      data: {id: '4', lastName: 'Berg'},
      label: 'serverQueryPartialTestChainDeferMiddle_user$defer$child',
      path: ['me'],
    });
    sinks[0].complete();
    await flush();
    expect(child.value).toEqual({lastName: 'Berg'});
  });

  it('fails the reads still waiting, not the query, when the request fails after the query resolved', async () => {
    const {environment, sinks} = createServer();
    const query = track(serverQuery(environment, SpreadsQuery, {}));
    await flush();
    const data = valueOf(query);
    const inner = track(
      readServerFragment(
        environment,
        InnerFragment,
        valueOf(track(readServerFragment(environment, OuterFragment, data))),
      ),
    );
    const client = followHandoff(data.client);
    sinks[0].error(new Error('backend failed'));
    await flush();
    expect(inner.status).toBe('rejected');
    expect(String(inner.error)).toContain('backend failed');
    expect(client).toEqual(['null', 'failed']);
  });

  it('rejects when its signal was already aborted, although the Store has its data', async () => {
    const {environment, sinks} = createServer();
    const first = serverQuery(environment, NameQuery, {});
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Zuck'}}});
    sinks[0].complete();
    await first;

    const signal = {
      aborted: true,
      addEventListener(): void {},
    };
    await expect(
      serverQuery(environment, StoreQuery, {}, {signal}),
    ).rejects.toThrow('serverQuery: The request was cancelled.');
  });

  it('waits for its response when the data it reads was invalidated', async () => {
    const {environment, sinks} = createServer();
    const first = serverQuery(environment, NameQuery, {});
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Zuck'}}});
    sinks[0].complete();
    await first;
    commitLocalUpdate(environment, store => {
      store.invalidateStore();
    });

    const query = track(serverQuery(environment, NameQuery, {}));
    await flush();
    expect(query.status).toBe('pending');

    sinks[1].next({data: {me: {__typename: 'User', id: '4', name: 'Mark'}}});
    sinks[1].complete();
    await flush();
    expect(valueOf(query).me?.name).toBe('Mark');
  });
});
