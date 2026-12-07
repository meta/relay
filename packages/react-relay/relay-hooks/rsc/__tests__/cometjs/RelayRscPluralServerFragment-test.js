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

// A server component reads a list of references with a plural `@server`
// fragment, as a client component reads them with `useFragment`. Each item is
// read with its own variables, for the execution that delivered it.

import type {RelayRscPluralServerFragmentTest_users$key} from './__generated__/RelayRscPluralServerFragmentTest_users.graphql';
import type {RelayRscPluralServerFragmentTestDeferQuery$variables} from './__generated__/RelayRscPluralServerFragmentTestDeferQuery.graphql';
import type {RelayRscPluralServerFragmentTestNodesQuery$variables} from './__generated__/RelayRscPluralServerFragmentTestNodesQuery.graphql';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {getRelayHandoff} = require('../../RelayHandoff');
const {createRscHandlerProvider} = require('../../RelayRscFieldHandler');
const serverQuery = require('../../serverQuery');
const {readServerFragment} = require('../../useServerFragment');
const {
  Environment,
  Network,
  Observable,
  RecordSource,
  Store,
  graphql,
} = require('relay-runtime');

const NodesQuery = graphql`
  query RelayRscPluralServerFragmentTestNodesQuery($ids: [ID!], $size: [Int])
  @server {
    nodes(ids: $ids) {
      ...RelayRscPluralServerFragmentTest_users
    }
  }
`;

const DeferQuery = graphql`
  query RelayRscPluralServerFragmentTestDeferQuery($size: [Int]) @server {
    me {
      neighbors {
        ...RelayRscPluralServerFragmentTest_users @defer(label: "neighbors")
      }
    }
  }
`;

const UsersFragment = graphql`
  fragment RelayRscPluralServerFragmentTest_users on User
  @server
  @relay(plural: true) {
    name
    profilePicture(size: $size) {
      uri
    }
    rootFragmentInstancesBadge(size: [32])
    ...RelayRscPluralServerFragmentTestClient_user @alias(as: "client")
  }
`;

graphql`
  fragment RelayRscPluralServerFragmentTestClient_user on User {
    name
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

function user(id: string, name: string, size: number) {
  return {
    __typename: 'User',
    id,
    name,
    profilePicture: {uri: `${name}@${size}`},
    profilePicture_rsc3127a5b0: {uri: `${name}@32`},
  };
}

function itemsOf(
  value: unknown,
): ReadonlyArray<{readonly [key: string]: unknown}> {
  if (!Array.isArray(value)) {
    throw new Error('Expected a list.');
  }
  return value.map((item: unknown) =>
    item != null && typeof item === 'object' ? {...item} : {},
  );
}

// A list's references; `useFragment`'s Flow types take no null items.
function refsOf<T>(list: ?ReadonlyArray<?T>): Array<T> {
  const refs: Array<T> = [];
  (list ?? []).forEach(item => {
    if (item != null) {
      refs.push(item);
    }
  });
  return refs;
}

function read(
  environment: Environment,
  refs: RelayRscPluralServerFragmentTest_users$key,
): Promise<unknown> {
  const thenable = readServerFragment(environment, UsersFragment, refs);
  return new Promise((resolve, reject) => thenable.then(resolve, reject));
}

function fragmentOwner(ref: unknown): unknown {
  return ref != null && typeof ref === 'object' ? ref.__fragmentOwner : null;
}

// The owner of an RSC field element's root fragment reference.
function ownerOf(element: unknown): unknown {
  const props =
    element != null && typeof element === 'object' ? element.props : null;
  return fragmentOwner(
    props != null && typeof props === 'object' ? props.user : null,
  );
}

function keyOf(element: unknown): unknown {
  return element != null && typeof element === 'object' ? element.key : null;
}

async function flush(): Promise<void> {
  for (let ii = 0; ii < 10; ii++) {
    await Promise.resolve();
  }
}

// One complete execution of `NodesQuery` (size 32) whose list has a repeated
// record, and one of `DeferQuery` (size 64) whose list items' data is
// deferred.
async function startTwoExecutions() {
  const {environment, sinks} = createServer();
  const nodesVariables: RelayRscPluralServerFragmentTestNodesQuery$variables = {
    ids: ['1', '404', '2', '1'],
    size: [32],
  };
  const nodes = serverQuery(environment, NodesQuery, nodesVariables);
  sinks[0].next({
    data: {
      nodes: [
        user('1', 'Alice', 32),
        null,
        user('2', 'Bob', 32),
        user('1', 'Alice', 32),
      ],
    },
  });
  sinks[0].complete();
  const deferVariables: RelayRscPluralServerFragmentTestDeferQuery$variables = {
    size: [64],
  };
  const deferred = serverQuery(environment, DeferQuery, deferVariables);
  sinks[1].next({
    data: {
      me: {
        __typename: 'User',
        id: '4',
        neighbors: [{__typename: 'User', id: '3'}],
      },
    },
    extensions: {is_final: false},
  });
  const nodeRefs = refsOf((await nodes).nodes);
  const neighborRefs = refsOf((await deferred).me?.neighbors);
  return {environment, neighborRefs, nodeRefs, sinks};
}

describe('a plural server fragment', () => {
  it('reads each reference in order, a repeated record included', async () => {
    const {environment, nodeRefs} = await startTwoExecutions();
    const items = itemsOf(await read(environment, nodeRefs));
    expect(items.map(item => item.name)).toEqual(['Alice', 'Bob', 'Alice']);
    expect(items.map(item => item.profilePicture)).toEqual([
      {uri: 'Alice@32'},
      {uri: 'Bob@32'},
      {uri: 'Alice@32'},
    ]);
    // Siblings never share a key, a repeated record's included.
    const keys = items.map(item => keyOf(item.rootFragmentInstancesBadge));
    expect(new Set(keys).size).toBe(3);
  });

  it("keeps each item's RSC field key across a reorder, a repeated record's included", async () => {
    const {environment, nodeRefs} = await startTwoExecutions();
    const [alice, bob, aliceAgain] = nodeRefs;
    const keysOf = (refs: RelayRscPluralServerFragmentTest_users$key) =>
      read(environment, refs).then(value =>
        itemsOf(value).map(item => keyOf(item.rootFragmentInstancesBadge)),
      );
    const [first, second, third] = await keysOf([alice, bob, aliceAgain]);
    expect(await keysOf([bob, alice, aliceAgain])).toEqual([
      second,
      first,
      third,
    ]);
  });

  it('reads an empty list as `useFragment` does', async () => {
    const {environment} = createServer();
    expect(await read(environment, [])).toEqual([]);
  });

  it('binds each item to the execution that delivered it, waiting for the one still delivering', async () => {
    const {environment, neighborRefs, nodeRefs, sinks} =
      await startTwoExecutions();
    let result = null;
    const reading = read(environment, [...nodeRefs, ...neighborRefs]).then(
      value => {
        result = value;
      },
    );
    await flush();
    // `NodesQuery` has ended, but the neighbor's data is still on its way.
    expect(result).toBe(null);
    sinks[1].next({
      data: user('3', 'Carol', 64),
      label: 'RelayRscPluralServerFragmentTestDeferQuery$defer$neighbors',
      path: ['me', 'neighbors', 0],
    });
    sinks[1].complete();
    await reading;
    const items = itemsOf(result);
    expect(items.map(item => item.name)).toEqual([
      'Alice',
      'Bob',
      'Alice',
      'Carol',
    ]);
    // Each item's variables are its own execution's.
    expect(items[3].profilePicture).toEqual({uri: 'Carol@64'});
    // RSC field elements and client fragment handoffs belong to the request
    // that delivered each item.
    const nodesOwner = fragmentOwner(nodeRefs[0]);
    const neighborsOwner = fragmentOwner(neighborRefs[0]);
    expect(nodesOwner).not.toBe(null);
    expect(neighborsOwner).not.toBe(null);
    expect(nodesOwner).not.toBe(neighborsOwner);
    expect(ownerOf(items[0].rootFragmentInstancesBadge)).toBe(nodesOwner);
    expect(ownerOf(items[3].rootFragmentInstancesBadge)).toBe(neighborsOwner);
    expect(getRelayHandoff(items[0].client)).not.toBe(null);
    expect(getRelayHandoff(items[3].client)).not.toBe(null);
  });

  it('keeps each RSC field element across a reorder', async () => {
    const {environment, nodeRefs} = await startTwoExecutions();
    const [alice, bob] = nodeRefs;
    const before = itemsOf(await read(environment, [alice, bob]));
    const after = itemsOf(await read(environment, [bob, alice]));
    expect(keyOf(after[1].rootFragmentInstancesBadge)).toBe(
      keyOf(before[0].rootFragmentInstancesBadge),
    );
    expect(keyOf(after[0].rootFragmentInstancesBadge)).toBe(
      keyOf(before[1].rootFragmentInstancesBadge),
    );
  });

  it('fails when the execution that delivered a missing item ends without it', async () => {
    const {environment, neighborRefs, nodeRefs, sinks} =
      await startTwoExecutions();
    const reading = read(environment, [...nodeRefs, ...neighborRefs]);
    sinks[1].complete();
    await expect(reading).rejects.toThrow(
      'The server query `RelayRscPluralServerFragmentTestDeferQuery` completed without the data of fragment `RelayRscPluralServerFragmentTest_users`.',
    );
  });
});
