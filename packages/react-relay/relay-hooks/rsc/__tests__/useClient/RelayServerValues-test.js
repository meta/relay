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

import type {RelayHandoffChunk} from '../../RelayHandoff';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';
import type {RelayFieldLoggerEvent} from 'relay-runtime/store/RelayStoreTypes';

const {getRelayHandoff} = require('../../RelayHandoff');
const {
  RelayServerValue,
  createRscHandlerProvider,
} = require('../../RelayRscFieldHandler');
const {readServerValue} = require('../../RelayServerValues');
const serverQuery = require('../../serverQuery');
const {readServerFragment} = require('../../useServerFragment');
const {closeGate, openTone} = require('./RelayServerValuesTestResolvers');
const {
  Environment,
  Network,
  Observable,
  Record: RelayModernRecord,
  RecordSource,
  Store,
  createOperationDescriptor,
  getRequest,
  graphql,
} = require('relay-runtime');

const AsyncQuery = graphql`
  query RelayServerValuesTestAsyncQuery @server {
    me {
      value: serverValuesTestAsync
    }
  }
`;

const DeferredQuery = graphql`
  query RelayServerValuesTestDeferredQuery @server {
    me {
      value: serverValuesTestDeferred
    }
  }
`;

const ListQuery = graphql`
  query RelayServerValuesTestListQuery @server {
    me {
      value: serverValuesTestList
    }
  }
`;

const NonNullJSONQuery = graphql`
  query RelayServerValuesTestNonNullJSONQuery @server {
    me {
      value: serverValuesTestNonNullJSON
    }
  }
`;

const NestedQuery = graphql`
  query RelayServerValuesTestNestedQuery @server {
    me {
      value: serverValuesTestNested
    }
  }
`;

const NestedAsyncQuery = graphql`
  query RelayServerValuesTestNestedAsyncQuery @server {
    me {
      value: serverValuesTestNestedAsync
    }
  }
`;

// A query whose client fragment alone selects the async value.
const CardQuery = graphql`
  query RelayServerValuesTestCardQuery @server {
    me {
      ...RelayServerValuesTestCard_user @alias(as: "card")
    }
  }
`;

graphql`
  fragment RelayServerValuesTestCard_user on User {
    serverValuesTestAsync
  }
`;

// Distinct operations that share the user's values with the two above.
const AsyncSecondQuery = graphql`
  query RelayServerValuesTestAsyncSecondQuery @server {
    me {
      second: serverValuesTestAsync
    }
  }
`;

// A handed-off fragment that streams a list whose items select a server value.
const StreamQuery = graphql`
  query RelayServerValuesTestStreamQuery @server {
    me {
      ...RelayServerValuesTestStream_user @alias(as: "client")
    }
  }
`;

graphql`
  fragment RelayServerValuesTestStream_user on User {
    friends(first: 1000) {
      edges @stream(initial_count: 1, label: "edges") {
        node {
          name
          serverValuesTestLength
        }
      }
    }
  }
`;

// A query and a handed-off fragment that select the async value with
// different arguments.
const ToneAQuery = graphql`
  query RelayServerValuesTestToneAQuery @server {
    me {
      value: serverValuesTestTone(tone: "A")
    }
  }
`;

const ToneBQuery = graphql`
  query RelayServerValuesTestToneBQuery @server {
    me {
      ...RelayServerValuesTestToneB_user @alias(as: "card")
    }
  }
`;

graphql`
  fragment RelayServerValuesTestToneB_user on User {
    serverValuesTestTone(tone: "B")
  }
`;

const NestedSecondQuery = graphql`
  query RelayServerValuesTestNestedSecondQuery @server {
    me {
      second: serverValuesTestNested
    }
  }
`;

const BrokenQuery = graphql`
  query RelayServerValuesTestBrokenQuery @server {
    me {
      value: serverValuesTestBroken
    }
  }
`;

const CaughtQuery = graphql`
  query RelayServerValuesTestCaughtQuery @server {
    me {
      caught: serverValuesTestBroken @catch(to: RESULT)
    }
  }
`;

// Two requests whose lists a plural server fragment reads together.
const PluralFirstQuery = graphql`
  query RelayServerValuesTestPluralFirstQuery @server {
    nodes(ids: ["1"]) {
      ...RelayServerValuesTestPlural_users
    }
  }
`;

const PluralSecondQuery = graphql`
  query RelayServerValuesTestPluralSecondQuery @server {
    nodes(ids: ["2"]) {
      ...RelayServerValuesTestPlural_users
    }
  }
`;

// The same list, whose items' data the response defers.
const PluralDeferredQuery = graphql`
  query RelayServerValuesTestPluralDeferredQuery @server {
    nodes(ids: ["2"]) {
      ...RelayServerValuesTestPlural_users @defer(label: "later")
    }
  }
`;

const PluralFragment = graphql`
  fragment RelayServerValuesTestPlural_users on User
  @server
  @relay(plural: true) {
    serverValuesTestLength
  }
`;

const ME = {data: {me: {__typename: 'User', id: '4', name: 'Ada'}}};

function createServer() {
  const sinks: Array<Sink<GraphQLResponse>> = [];
  const events: Array<RelayFieldLoggerEvent> = [];
  const rsc = createRscHandlerProvider();
  const environment = new Environment({
    handlerProvider: rsc.handlerProvider,
    isServer: true,
    network: Network.create(() =>
      Observable.create((sink: Sink<GraphQLResponse>) => {
        sinks.push(sink);
      }),
    ),
    relayFieldLogger: event => {
      events.push(event);
    },
    store: new Store(new RecordSource()),
  });
  rsc.bind(environment);
  return {environment, events, sinks};
}

// An `AbortController` (whose type not every Flow environment declares).
function createAbortController() {
  const listeners: Set<() => void> = new Set();
  const signal = {
    aborted: false,
    addEventListener(type: 'abort', listener: () => void): void {
      listeners.add(listener);
    },
    removeEventListener(type: 'abort', listener: () => void): void {
      listeners.delete(listener);
    },
  };
  return {
    abort(): void {
      signal.aborted = true;
      listeners.forEach(listener => listener());
    },
    signal,
  };
}

async function flush(): Promise<void> {
  for (let ii = 0; ii < 50; ii++) {
    await Promise.resolve();
  }
}

// The server values written in the Store for the user.
function storedValues(environment: Environment): Array<unknown> {
  const record = environment.getStore().getSource().get('4');
  return record == null
    ? []
    : RelayModernRecord.getFields(record)
        .filter(key => key.startsWith('serverValue$'))
        .map(key => RelayModernRecord.getValue(record, key));
}

describe('server values', () => {
  it('delivers an async value that settles after the response ended', async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, AsyncQuery, {});
    sinks[0].next(ME);
    sinks[0].complete();
    await flush();
    open();
    expect(await result).toEqual({me: {value: 'late Ada'}});
  });

  it("sends a client fragment's data once its server values settled, with them", async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, CardQuery, {});
    sinks[0].next(ME);
    sinks[0].complete();
    const root = getRelayHandoff((await result).me?.card);
    // None of the fragment's data goes before its value settled.
    expect(root?.payload).toBe(null);
    let sent = false;
    void root?.next.then(() => {
      sent = true;
    });
    await flush();
    expect(sent).toBe(false);
    open();
    const chunk = await root?.next;
    expect(chunk?.payload).toEqual({
      data: {serverValuesTestAsync: 'late Ada'},
    });
    expect(await chunk?.next).toBe(null);
  });

  it('keeps a settled value when another request writes its field again', async () => {
    closeGate()();
    const {environment, sinks} = createServer();
    const first = serverQuery(environment, AsyncQuery, {});
    sinks[0].next(ME);
    sinks[0].complete();
    expect(await first).toEqual({me: {value: 'late Ada'}});
    // Evaluating the value again would wait for the gate.
    const open = closeGate();
    let settled = false;
    const second = serverQuery(environment, AsyncQuery, {}).then(data => {
      settled = true;
      return data;
    });
    sinks[1].next(ME);
    sinks[1].complete();
    await flush();
    expect(settled).toBe(true);
    open();
    expect(await second).toEqual({me: {value: 'late Ada'}});
  });

  it('evaluates a deferred root once its deferred data arrives', async () => {
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, DeferredQuery, {});
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[0].next({
      data: {lastName: 'Lovelace'},
      label: 'RelayServerValuesTestDeferred$defer$lastName',
      path: ['me'],
      extensions: {is_final: true},
    });
    sinks[0].complete();
    expect(await result).toEqual({me: {value: 'Ada Lovelace'}});
  });

  it('fails a value whose deferred root data never arrives', async () => {
    const {environment, events, sinks} = createServer();
    const result = serverQuery(environment, DeferredQuery, {});
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[0].complete();
    expect(await result).toEqual({me: {value: null}});
    expect(events.map(event => event.kind)).toEqual([
      'relay_field_payload.error',
    ]);
  });

  it('delivers a list value with each item checked against the item type', async () => {
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, ListQuery, {});
    sinks[0].next(ME);
    sinks[0].complete();
    expect(await result).toEqual({me: {value: [3, null]}});
  });

  it('fails a value with a non-null list item whose JSON copy is null', async () => {
    const {environment, events, sinks} = createServer();
    const result = serverQuery(environment, NonNullJSONQuery, {});
    sinks[0].next(ME);
    sinks[0].complete();
    expect(await result).toEqual({me: {value: null}});
    expect(events.map(event => event.kind)).toEqual([
      'relay_field_payload.error',
    ]);
  });

  it('fails a value whose root data no open request can deliver', async () => {
    const {environment, sinks} = createServer();
    const controller = createAbortController();
    const result = serverQuery(
      environment,
      DeferredQuery,
      {},
      {signal: controller.signal},
    );
    sinks[0].next({...ME, extensions: {is_final: false}});
    await flush();
    controller.abort();
    await expect(result).rejects.toThrow(
      'serverQuery: The request was cancelled.',
    );
    // The placeholder stays in the Store; a reader with no open request
    // reads it.
    const [value] = storedValues(environment);
    if (!(value instanceof RelayServerValue)) {
      throw new Error('Expected a server value placeholder.');
    }
    const owner = createOperationDescriptor(
      getRequest(DeferredQuery),
      {},
    ).request;
    let pending: unknown = null;
    try {
      readServerValue(environment, value, owner);
    } catch (thrown: unknown) {
      pending = thrown;
    }
    let settled = false;
    void Promise.resolve(pending).then(() => {
      settled = true;
    });
    await flush();
    expect(settled).toBe(true);
    expect(readServerValue(environment, value, owner)).toBe(null);
  });

  it('rejects when aborted while a value is pending, and writes nothing later', async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    const controller = createAbortController();
    const result = serverQuery(
      environment,
      AsyncQuery,
      {},
      {signal: controller.signal},
    );
    sinks[0].next(ME);
    sinks[0].complete();
    await flush();
    controller.abort();
    await expect(result).rejects.toThrow(
      'serverQuery: The request was cancelled.',
    );
    open();
    await flush();
    const values = storedValues(environment);
    expect(values).toHaveLength(1);
    expect(values[0]).toBeInstanceOf(RelayServerValue);
  });

  it('runs a value whose root fragment reads a pending server value once it settles', async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    let settled = false;
    const result = serverQuery(environment, NestedQuery, {}).then(data => {
      settled = true;
      return data;
    });
    sinks[0].next(ME);
    sinks[0].complete();
    await flush();
    expect(settled).toBe(false);
    open();
    expect(await result).toEqual({me: {value: 'nested late Ada'}});
  });

  it('runs an async value whose root fragment reads a pending server value once it settles', async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    let settled = false;
    const result = serverQuery(environment, NestedAsyncQuery, {}).then(data => {
      settled = true;
      return data;
    });
    sinks[0].next(ME);
    sinks[0].complete();
    await flush();
    expect(settled).toBe(false);
    open();
    expect(await result).toEqual({me: {value: 'nested async late Ada'}});
  });

  it("does not fail a request's values when another request in its Environment fails", async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    const controller = createAbortController();
    const failing = serverQuery(
      environment,
      DeferredQuery,
      {},
      {signal: controller.signal},
    );
    const result = serverQuery(environment, AsyncQuery, {});
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[1].next(ME);
    sinks[1].complete();
    await flush();
    controller.abort();
    await expect(failing).rejects.toThrow(
      'serverQuery: The request was cancelled.',
    );
    open();
    expect(await result).toEqual({me: {value: 'late Ada'}});
  });

  describe('shared by two requests', () => {
    // Both requests publish the same values, end their responses, and wait.
    function startBoth(
      first: typeof NestedQuery | typeof AsyncQuery,
      second: typeof NestedSecondQuery | typeof AsyncSecondQuery,
    ) {
      const {environment, sinks} = createServer();
      const controller = createAbortController();
      const results = [
        serverQuery(environment, first, {}, {signal: controller.signal}),
        serverQuery(environment, second, {}),
      ];
      sinks.forEach(sink => {
        sink.next(ME);
        sink.complete();
      });
      return {controller, environment, results};
    }

    it('settles a nested value for both when neither is aborted', async () => {
      const open = closeGate();
      const {results} = startBoth(NestedQuery, NestedSecondQuery);
      await flush();
      open();
      expect(await Promise.all(results)).toEqual([
        {me: {value: 'nested late Ada'}},
        {me: {second: 'nested late Ada'}},
      ]);
    });

    it('settles a value for the request that was not aborted', async () => {
      const open = closeGate();
      const {controller, results} = startBoth(AsyncQuery, AsyncSecondQuery);
      await flush();
      controller.abort();
      await expect(results[0]).rejects.toThrow('cancelled');
      open();
      expect(await results[1]).toEqual({me: {second: 'late Ada'}});
    });

    it('settles a nested value for the request that was not aborted', async () => {
      const open = closeGate();
      const {controller, results} = startBoth(NestedQuery, NestedSecondQuery);
      await flush();
      controller.abort();
      await expect(results[0]).rejects.toThrow('cancelled');
      open();
      expect(await results[1]).toEqual({me: {second: 'nested late Ada'}});
    });

    it('hands off a value another request published, after both responses ended', async () => {
      const open = closeGate();
      const {environment, sinks} = createServer();
      const controller = createAbortController();
      const first = serverQuery(
        environment,
        AsyncQuery,
        {},
        {signal: controller.signal},
      );
      sinks[0].next(ME);
      sinks[0].complete();
      const second = serverQuery(environment, CardQuery, {});
      sinks[1].next(ME);
      sinks[1].complete();
      // The second request's data did not change the user's record.
      const data = await second;
      await flush();
      const root = getRelayHandoff(data.me?.card);
      // The root's payload waits for the value.
      expect(root?.payload).toBe(null);
      controller.abort();
      await expect(first).rejects.toThrow('cancelled');
      open();
      const chunk = await root?.next;
      expect(JSON.stringify(chunk?.payload)).toContain('late Ada');
    });

    it('owns only the arguments it selects', async () => {
      const {environment, sinks} = createServer();
      const controller = createAbortController();
      const first = serverQuery(
        environment,
        ToneAQuery,
        {},
        {signal: controller.signal},
      );
      sinks[0].next(ME);
      sinks[0].complete();
      const second = serverQuery(environment, ToneBQuery, {});
      sinks[1].next(ME);
      sinks[1].complete();
      const root = getRelayHandoff((await second).me?.card);
      openTone('B');
      const chunk = await root?.next;
      expect(JSON.stringify(chunk?.payload)).toContain('tone B');
      // The second request ended without waiting for the first's value.
      expect(await chunk?.next).toBe(null);
      controller.abort();
      await expect(first).rejects.toThrow('cancelled');
      openTone('A');
      await flush();
      const values = storedValues(environment);
      expect(values.filter(value => value === 'tone B')).toHaveLength(1);
      expect(
        values.filter(value => value instanceof RelayServerValue),
      ).toHaveLength(1);
    });

    it('writes nothing once every request is aborted', async () => {
      const open = closeGate();
      const {environment, sinks} = createServer();
      const controllers = [createAbortController(), createAbortController()];
      const results = [
        serverQuery(
          environment,
          NestedQuery,
          {},
          {signal: controllers[0].signal},
        ),
        serverQuery(
          environment,
          NestedSecondQuery,
          {},
          {signal: controllers[1].signal},
        ),
      ];
      sinks.forEach(sink => {
        sink.next(ME);
        sink.complete();
      });
      await flush();
      controllers.forEach(controller => controller.abort());
      await expect(results[0]).rejects.toThrow('cancelled');
      await expect(results[1]).rejects.toThrow('cancelled');
      open();
      await flush();
      const values = storedValues(environment);
      expect(values).toHaveLength(2);
      values.forEach(value => expect(value).toBeInstanceOf(RelayServerValue));
    });
  });

  it('admits the values of a streamed list in work linear in its length', async () => {
    const RelayServerHandoff = require('../../RelayServerHandoff');
    async function stream(count: number) {
      const {environment, sinks} = createServer();
      const result = serverQuery(environment, StreamQuery, {});
      const item = (ii: number) => ({
        cursor: `c${ii}`,
        node: {__typename: 'User', id: `f${ii}`, name: `friend${ii}`},
      });
      sinks[0].next({
        data: {
          me: {__typename: 'User', friends: {edges: [item(0)]}, id: '4'},
        },
        extensions: {is_final: false},
      });
      const root = getRelayHandoff((await result).me?.client);
      for (let ii = 1; ii < count; ii++) {
        sinks[0].next({
          data: item(ii),
          label: 'RelayServerValuesTestStream_user$stream$edges',
          path: ['me', 'friends', 'edges', ii],
        });
      }
      sinks[0].complete();
      const valuesIn = (data: unknown) =>
        (
          (JSON.stringify(data) ?? '').match(/"serverValuesTestLength":\d+/g) ??
          []
        ).length;
      let lengths = valuesIn(root?.payload);
      let chunk: ?RelayHandoffChunk = await root?.next;
      while (chunk != null) {
        lengths += valuesIn(chunk.payload);
        chunk = await chunk.next;
      }
      return lengths;
    }
    // The records the handoff traverses, for the query's own records and its
    // client root alike, and the record fields it lists.
    const getFields = jest.spyOn(RelayModernRecord, 'getFields');
    const work = async (count: number) => {
      getFields.mockClear();
      const visits = RelayServerHandoff.visitCount;
      const values = await stream(count);
      return {
        fields: getFields.mock.calls.length,
        values,
        visits: RelayServerHandoff.visitCount - visits,
      };
    };
    const small = await work(100);
    const large = await work(200);
    getFields.mockRestore();
    // Every item's value reaches the client.
    expect(small.values).toBe(100);
    expect(large.values).toBe(200);
    expect(large.visits / small.visits).toBeLessThan(2.2);
    expect(large.fields).toBeLessThanOrEqual(2 * small.fields + 2);
  });

  describe('read through a plural server fragment', () => {
    // The references of each request's list, once both delivered their data.
    async function readBoth(failSecond: boolean) {
      const {environment, sinks} = createServer();
      const first = serverQuery(environment, PluralFirstQuery, {});
      const second = serverQuery(environment, PluralSecondQuery, {});
      sinks[0].next({
        data: {nodes: [{__typename: 'User', id: '1', name: 'Ada'}]},
      });
      sinks[0].complete();
      sinks[1].next({
        data: {nodes: [{__typename: 'User', id: '2', name: 'Grace'}]},
        extensions: {is_final: false},
      });
      const refs = [
        ...((await first).nodes ?? []),
        ...((await second).nodes ?? []),
      ].filter(Boolean);
      if (failSecond) {
        sinks[1].error(new Error('The second request failed.'));
      } else {
        sinks[1].complete();
      }
      await flush();
      const thenable = readServerFragment(environment, PluralFragment, refs);
      return new Promise((resolve, reject) => thenable.then(resolve, reject));
    }

    it("reads each item's value", async () => {
      expect(await readBoth(false)).toEqual([
        {serverValuesTestLength: 3},
        {serverValuesTestLength: 5},
      ]);
    });

    it('reads each item for the request that delivered it', async () => {
      // As a single reference from the failed request does.
      await expect(readBoth(true)).rejects.toThrow(
        'The second request failed.',
      );
    });

    it("waits for an item's data while its own request delivers it, although another request ended", async () => {
      const {environment, sinks} = createServer();
      const first = serverQuery(environment, PluralFirstQuery, {});
      const second = serverQuery(environment, PluralDeferredQuery, {});
      sinks[0].next({
        data: {nodes: [{__typename: 'User', id: '1', name: 'Ada'}]},
      });
      sinks[0].complete();
      sinks[1].next({
        data: {nodes: [{__typename: 'User', id: '2'}]},
        extensions: {is_final: false},
      });
      const refs = [
        ...((await first).nodes ?? []),
        ...((await second).nodes ?? []),
      ].filter(Boolean);
      const read = () =>
        new Promise((resolve, reject) =>
          readServerFragment(environment, PluralFragment, refs).then(
            resolve,
            reject,
          ),
        );
      let settled: ?{thrown: unknown} = null;
      read().then(
        () => {
          settled = {thrown: null};
        },
        (thrown: unknown) => {
          settled = {thrown};
        },
      );
      await flush();
      // The first request ended, but the second item's request is still
      // delivering its data.
      expect(settled).toBe(null);
      sinks[1].next({
        data: {__typename: 'User', id: '2', name: 'Grace'},
        label: 'RelayServerValuesTestPluralDeferredQuery$defer$later',
        path: ['nodes', 0],
      });
      sinks[1].complete();
      await flush();
      // The item's value was still being evaluated when its data arrived: the
      // read suspends on it (rejects with its promise), as a single
      // reference's read does, and reads the values once it settled.
      const thrown = settled?.thrown;
      expect(thrown).toBeInstanceOf(Promise);
      await thrown;
      expect(await read()).toEqual([
        {serverValuesTestLength: 3},
        {serverValuesTestLength: 5},
      ]);
    });
  });

  it('logs a failed value once, as handled where it is caught', async () => {
    const run = async (query: typeof BrokenQuery | typeof CaughtQuery) => {
      const {environment, events, sinks} = createServer();
      const result = serverQuery(environment, query, {});
      sinks[0].next(ME);
      sinks[0].complete();
      const data = await result;
      return {
        data,
        logged: events.map(event =>
          event.kind === 'relay_field_payload.error'
            ? [event.fieldPath, event.handled]
            : event.kind,
        ),
      };
    };
    expect(await run(BrokenQuery)).toEqual({
      data: {me: {value: null}},
      logged: [['value', false]],
    });
    expect(await run(CaughtQuery)).toEqual({
      data: {me: {caught: {ok: false, errors: [expect.anything()]}}},
      logged: [['caught', true]],
    });
  });
});
