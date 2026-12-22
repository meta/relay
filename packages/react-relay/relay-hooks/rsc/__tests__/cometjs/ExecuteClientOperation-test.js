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

// Client-rooted operations executed on the
// server, with the real artifacts the compiler emits for them.

import type {ServerEnvironmentConfig} from '../../../../rsc_EXPERIMENTAL';
import type {ClientOperationChunk} from '../../executeClientOperation';
import type {ConcreteRequest, IEnvironment} from 'relay-runtime';
import type {
  GraphQLResponse,
  GraphQLSingularResponse,
} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';
import type {OperationLoader} from 'relay-runtime/store/RelayStoreTypes';
import type {
  NormalizationSelection,
  NormalizationSplitOperation,
} from 'relay-runtime/util/NormalizationNode';

const {createServerEnvironment} = require('../../../../rsc_EXPERIMENTAL');
const {wrapRscNodes} = require('../../../../rsc-client_EXPERIMENTAL');
const {executeClientOperation} = require('../../executeClientOperation');
const {
  RelayServerValue,
  createRscHandlerProvider,
} = require('../../RelayRscFieldHandler');
const RelayServerHandoff = require('../../RelayServerHandoff');
const {getServerQueryExecution} = require('../../serverQueryExecutions');
const {providerLoader} = require('../RelayHandoffModuleProviders');
const AliasedQueryServer = require('./__generated__/ExecuteClientOperationTestAliasedQuery$serverRequest.graphql');
const AsyncQueryServer = require('./__generated__/ExecuteClientOperationTestAsyncQuery$serverRequest.graphql');
const BrokenQueryServer = require('./__generated__/ExecuteClientOperationTestBrokenQuery$serverRequest.graphql');
const DeferBrokenQueryServer = require('./__generated__/ExecuteClientOperationTestDeferBrokenQuery$serverRequest.graphql');
const DeferQueryServer = require('./__generated__/ExecuteClientOperationTestDeferQuery$serverRequest.graphql');
const InstancesQueryServer = require('./__generated__/ExecuteClientOperationTestInstancesQuery$serverRequest.graphql');
const ModuleDeferQueryServer = require('./__generated__/ExecuteClientOperationTestModuleDeferQuery$serverRequest.graphql');
const ModuleQueryServer = require('./__generated__/ExecuteClientOperationTestModuleQuery$serverRequest.graphql');
const MutationServer = require('./__generated__/ExecuteClientOperationTestMutation$serverRequest.graphql');
const NestedDeferQueryServer = require('./__generated__/ExecuteClientOperationTestNestedDeferQuery$serverRequest.graphql');
const NestedModuleQueryServer = require('./__generated__/ExecuteClientOperationTestNestedModuleQuery$serverRequest.graphql');
const NestedStreamQueryServer = require('./__generated__/ExecuteClientOperationTestNestedStreamQuery$serverRequest.graphql');
const NodeDeferQueryServer = require('./__generated__/ExecuteClientOperationTestNodeDeferQuery$serverRequest.graphql');
const OuterModuleNormalization = require('./__generated__/ExecuteClientOperationTestOuterModule_name$normalization.graphql');
const PanelUserFragment = require('./__generated__/ExecuteClientOperationTestPanel_user.graphql');
const PlainNormalization = require('./__generated__/ExecuteClientOperationTestPlain_name$normalization.graphql');
const QueryServer = require('./__generated__/ExecuteClientOperationTestQuery$serverRequest.graphql');
const RequiredQueryServer = require('./__generated__/ExecuteClientOperationTestRequiredQuery$serverRequest.graphql');
const StaggeredQueryServer = require('./__generated__/ExecuteClientOperationTestStaggeredQuery$serverRequest.graphql');
const StreamQueryServer = require('./__generated__/ExecuteClientOperationTestStreamQuery$serverRequest.graphql');
const WatchedQueryServer = require('./__generated__/ExecuteClientOperationTestWatchedQuery$serverRequest.graphql');
const {
  closeGate,
  releaseStaggered,
} = require('./ExecuteClientOperationTestResolvers');
const {
  Environment,
  FRAGMENT_OWNER_KEY,
  Network,
  Observable,
  Record: RelayModernRecord,
  RecordSource,
  Store,
  createOperationDescriptor,
  getFragment,
  getRequest,
  getSelector,
  graphql,
  handlePotentialSnapshotErrors,
} = require('relay-runtime');
const {
  MultiActorEnvironment,
  getActorIdentifier,
} = require('relay-runtime/multi-actor-environment');

const Query = graphql`
  query ExecuteClientOperationTestQuery {
    me {
      name
      value: clientRootedValue
      panel: clientRootedPanel(greeting: "hi")
    }
  }
`;
const RequiredQuery = graphql`
  query ExecuteClientOperationTestRequiredQuery {
    me {
      name @required(action: LOG)
      value: clientRootedValue
      panel: clientRootedPanel(greeting: "hi")
    }
  }
`;
const AliasedQuery = graphql`
  query ExecuteClientOperationTestAliasedQuery {
    me {
      first: clientRootedPanel(greeting: "hi")
      second: clientRootedPanel(greeting: "hi")
      a: clientRootedValue
      b: clientRootedValue
    }
  }
`;
const InstancesQuery = graphql`
  query ExecuteClientOperationTestInstancesQuery {
    me {
      thumbnail: rootFragmentInstancesPhotoPanel(size: [32])
      enlarged: rootFragmentInstancesPhotoPanel(size: [128])
    }
  }
`;
const AsyncQuery = graphql`
  query ExecuteClientOperationTestAsyncQuery {
    me {
      late: clientRootedAsync
    }
  }
`;
const BrokenQuery = graphql`
  query ExecuteClientOperationTestBrokenQuery {
    me {
      broken: clientRootedBroken
    }
  }
`;
const DeferQuery = graphql`
  query ExecuteClientOperationTestDeferQuery {
    me {
      name
      ...ExecuteClientOperationTestDeferred_user @defer(label: "deferred")
    }
  }
`;
graphql`
  fragment ExecuteClientOperationTestDeferred_user on User {
    value: clientRootedValue
  }
`;
const DeferBrokenQuery = graphql`
  query ExecuteClientOperationTestDeferBrokenQuery {
    me {
      name
      ...ExecuteClientOperationTestDeferredBroken_user @defer(label: "broken")
    }
  }
`;
graphql`
  fragment ExecuteClientOperationTestDeferredBroken_user on User {
    broken: clientRootedBroken
  }
`;
const StreamQuery = graphql`
  query ExecuteClientOperationTestStreamQuery {
    me {
      friends(first: 1000) {
        edges @stream(initial_count: 1, label: "edges") {
          node {
            name
            value: clientRootedValue
          }
        }
      }
    }
  }
`;
graphql`
  fragment ExecuteClientOperationTestInner_user on User {
    value: clientRootedValue
  }
`;
graphql`
  fragment ExecuteClientOperationTestOuter_user on User {
    name
    ...ExecuteClientOperationTestInner_user @defer(label: "inner")
  }
`;
const NestedDeferQuery = graphql`
  query ExecuteClientOperationTestNestedDeferQuery {
    me {
      ...ExecuteClientOperationTestOuter_user @defer(label: "outer")
    }
  }
`;
graphql`
  fragment ExecuteClientOperationTestStreamedInner_user on User {
    value: clientRootedValue
  }
`;
const NestedStreamQuery = graphql`
  query ExecuteClientOperationTestNestedStreamQuery {
    me {
      friends(first: 1000) {
        edges @stream(initial_count: 0, label: "items") {
          node {
            name
            ...ExecuteClientOperationTestStreamedInner_user
              @defer(label: "inner")
          }
        }
      }
    }
  }
`;

const WatchedQuery = graphql`
  query ExecuteClientOperationTestWatchedQuery {
    me {
      async: clientRootedAsync
      friends(first: 1000) {
        edges {
          node {
            panel: clientRootedPanel(greeting: "watched")
          }
        }
      }
    }
  }
`;

const StaggeredQuery = graphql`
  query ExecuteClientOperationTestStaggeredQuery {
    me {
      friends(first: 1000) {
        edges {
          node {
            name
            staggered: clientRootedStaggered
          }
        }
      }
    }
  }
`;
graphql`
  fragment ExecuteClientOperationTestNodeDeferred_node on Node {
    ... on User {
      value: clientRootedValue
    }
  }
`;
const NodeDeferQuery = graphql`
  query ExecuteClientOperationTestNodeDeferQuery {
    node(id: "4") {
      ...ExecuteClientOperationTestNodeDeferred_node @defer(label: "user")
    }
  }
`;
graphql`
  fragment ExecuteClientOperationTestDeferredPlainText_name on PlainUserNameRenderer {
    plaintext
  }
`;
graphql`
  fragment ExecuteClientOperationTestDeferredPlain_name on PlainUserNameRenderer {
    ...ExecuteClientOperationTestDeferredPlainText_name
      @defer(label: "plaintext")
  }
`;
const ModuleDeferQuery = graphql`
  query ExecuteClientOperationTestModuleDeferQuery {
    me {
      value: clientRootedValue
      nameRenderer @match {
        ...ExecuteClientOperationTestDeferredPlain_name
          @module(name: "../RelayHandoffTestPlainRenderer.react")
      }
    }
  }
`;
const ModuleQuery = graphql`
  query ExecuteClientOperationTestModuleQuery {
    me {
      value: clientRootedValue
      nameRenderer @match {
        ...ExecuteClientOperationTestPlain_name
          @module(name: "../RelayHandoffTestPlainRenderer.react")
      }
    }
  }
`;
graphql`
  fragment ExecuteClientOperationTestPlain_name on PlainUserNameRenderer {
    plaintext
  }
`;
const NestedModuleQuery = graphql`
  query ExecuteClientOperationTestNestedModuleQuery {
    me {
      nameRenderer @match {
        ...ExecuteClientOperationTestOuterModule_name
          @module(name: "../RelayHandoffTestPlainRenderer.react")
      }
      late: clientRootedAsync
    }
  }
`;
graphql`
  fragment ExecuteClientOperationTestOuterModule_name on PlainUserNameRenderer {
    user {
      nameRenderer @match {
        ...ExecuteClientOperationTestPlain_name
          @module(name: "../RelayHandoffTestPlainRenderer.react")
      }
    }
  }
`;
const Mutation = graphql`
  mutation ExecuteClientOperationTestMutation($input: ActorNameChangeInput) {
    actorNameChange(input: $input) {
      actor {
        __typename
        ... on User {
          value: clientRootedValue
          panel: clientRootedPanel(greeting: "m")
        }
      }
    }
  }
`;

const ME = {data: {me: {id: '4', name: 'Ada'}}};

type NetworkLog = {
  calls: Array<string>,
  sinks: Array<Sink<GraphQLResponse>>,
  unsubscribed: Array<string>,
};

function createNetwork(log: NetworkLog) {
  return Network.create(params =>
    Observable.create((sink: Sink<GraphQLResponse>) => {
      log.calls.push(params.name);
      log.sinks.push(sink);
      return () => {
        log.unsubscribed.push(params.name);
      };
    }),
  );
}

// Counts the record reads: the handoff's and the placement's work.
class CountingRecordSource extends RecordSource {
  reads: number = 0;
  get(dataID: string): ReturnType<RecordSource['get']> {
    this.reads++;
    return super.get(dataID);
  }
}

// The tests' operation loader: an artifact's provider, as an app's loader
// calls it, else the plain name renderer's normalization.
function moduleNormalization(reference: unknown) {
  return providerLoader.get(reference) ?? PlainNormalization;
}

// A request's server Environment. With `config` (from
// `createServerEnvironment`), it uses that `rsc` handler provider; otherwise
// its own, which `bind` connects to another Environment object too.
function createServer(
  config?: ServerEnvironmentConfig,
  getDataID?: (
    fieldValue: {readonly [key: string]: unknown},
    typeName: string,
  ) => unknown,
  operationLoader?: OperationLoader,
): {
  ...NetworkLog,
  bind: (environment: IEnvironment) => void,
  environment: Environment,
  source: CountingRecordSource,
} {
  const log: NetworkLog = {calls: [], sinks: [], unsubscribed: []};
  const source = new CountingRecordSource();
  const rsc = createRscHandlerProvider();
  const environment = new Environment({
    ...(getDataID != null ? {getDataID} : null),
    handlerProvider: config?.handlerProvider ?? rsc.handlerProvider,
    isServer: true,
    network: createNetwork(log),
    operationLoader: operationLoader ?? {
      get: moduleNormalization,
      load: reference => Promise.resolve(moduleNormalization(reference)),
    },
    store: new Store(source),
  });
  if (config == null) {
    rsc.bind(environment);
  }
  return {...log, bind: rsc.bind, environment, source};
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

async function collect(
  head: Promise<?ClientOperationChunk>,
): Promise<Array<GraphQLSingularResponse>> {
  const payloads: Array<GraphQLSingularResponse> = [];
  let link = await head;
  while (link != null) {
    const {payload} = link;
    if (Array.isArray(payload)) {
      throw new Error('Expected one payload per link.');
    }
    if ('hasNext' in payload) {
      throw new Error('Expected label/path payloads.');
    }
    payloads.push(payload);
    link = await link.next;
  }
  return payloads;
}

function isObject(value: unknown): value is {readonly [key: string]: unknown} {
  return value != null && typeof value === 'object' && !Array.isArray(value);
}

// The object at `path` in `value`.
function at(
  value: unknown,
  ...path: ReadonlyArray<string>
): {readonly [key: string]: unknown} {
  const result = path.reduce(
    (current: unknown, key) => (isObject(current) ? current[key] : null),
    value,
  );
  if (!isObject(result)) {
    throw new Error(`Expected an object at ${path.join('.')}.`);
  }
  return result;
}

function scalar(name: string): NormalizationSelection {
  return {alias: null, args: null, kind: 'ScalarField', name};
}

// `node`, with its operation's selections replaced: hand-built normalization
// AST for shapes the tests' queries do not have.
function withSelections(
  node: ConcreteRequest,
  selections: ReadonlyArray<NormalizationSelection>,
): ConcreteRequest {
  return {...node, operation: {...node.operation, selections}};
}

function me(payload: GraphQLSingularResponse): {
  readonly [key: string]: unknown,
} {
  return at(payload.data, 'me');
}

describe('executeClientOperation', () => {
  it('places an RSC field and a server value where the client normalizes them', async () => {
    let server = null;
    // Through the experimental server entry, as a host calls it.
    const head = createServerEnvironment(config => {
      server = createServer(config);
      return server.environment;
    }).executeClientOperation(QueryServer, Query, {});
    if (server == null) {
      throw new Error('Expected a server Environment.');
    }
    const {sinks} = server;
    sinks[0].next(ME);
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads).toHaveLength(1);
    const user = me(payloads[0]);
    expect(user.name).toBe('Ada');
    expect(user.value).toBe('value of Ada');
    const panel = user.panel;
    expect(at(panel, 'props').args).toEqual({greeting: 'hi'});
    expect(at(panel, 'props', 'user').__id).toBe('4');
    // The root fragment's data stays on the server: the payload has only
    // what the client's artifact reads.
    expect(JSON.stringify(payloads[0].data)).not.toContain('clientRooted');
    expect(Object.keys(user).sort()).toEqual(['id', 'name', 'panel', 'value']);

    // The client normalizes the payload with its own artifact.
    const wrapped = wrapRscNodes(payloads[0].data);
    if (!isObject(wrapped)) {
      throw new Error('Expected data.');
    }
    const client = new Environment({
      network: Network.create(() => Observable.from({data: wrapped})),
      store: new Store(new RecordSource()),
    });
    const operation = createOperationDescriptor(Query, {});
    await client.execute({operation}).toPromise();
    const read = at(client.lookup(operation.fragment).data, 'me');
    expect(read.name).toBe('Ada');
    expect(read.value).toBe('value of Ada');
    expect(at(read, 'panel').status).toBe('fulfilled');
    expect(at(read, 'panel').value).toBe(panel);
  });

  it("delivers a @required field's null; the client's own read applies @required", async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      RequiredQueryServer,
      RequiredQuery,
      {},
    );
    sinks[0].next({data: {me: {id: '4', name: null}}});
    sinks[0].complete();
    const [payload] = await collect(head);
    const user = me(payload);
    expect(user.name).toBe(null);
    expect(at(user.panel, 'props', 'user').__id).toBe('4');

    const events: Array<unknown> = [];
    const wrapped = wrapRscNodes(payload.data);
    if (!isObject(wrapped)) {
      throw new Error('Expected data.');
    }
    const client = new Environment({
      network: Network.create(() => Observable.from({data: wrapped})),
      relayFieldLogger: event => {
        events.push(event);
      },
      store: new Store(new RecordSource()),
    });
    const operation = createOperationDescriptor(RequiredQuery, {});
    await client.execute({operation}).toPromise();
    const snapshot = client.lookup(operation.fragment);
    expect(snapshot.data).toEqual({me: null});
    handlePotentialSnapshotErrors(client, snapshot.fieldErrors);
    expect(events).toEqual([
      expect.objectContaining({
        fieldPath: 'me.name',
        kind: 'missing_required_field.log',
        owner: 'ExecuteClientOperationTestRequiredQuery',
      }),
    ]);
  });

  it('places one value for an RSC field or a server value selected under two aliases', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      AliasedQueryServer,
      AliasedQuery,
      {},
    );
    sinks[0].next(ME);
    sinks[0].complete();
    const [payload] = await collect(head);
    const user = me(payload);
    // One storage key: one element, rendered once, for both aliases.
    expect(user.first).toBe(user.second);
    expect(user.a).toBe('value of Ada');
    expect(user.b).toBe(user.a);

    // The client's normalizer gets one value per storage key.
    const warnings: Array<string> = [];
    const spy = jest.spyOn(console, 'error').mockImplementation(message => {
      warnings.push(String(message));
    });
    try {
      const wrapped = wrapRscNodes(payload.data);
      if (!isObject(wrapped)) {
        throw new Error('Expected data.');
      }
      const client = new Environment({
        network: Network.create(() => Observable.from({data: wrapped})),
        store: new Store(new RecordSource()),
      });
      const operation = createOperationDescriptor(AliasedQuery, {});
      await client.execute({operation}).toPromise();
      const read = at(client.lookup(operation.fragment).data, 'me');
      expect(read.first).toBe(read.second);
    } finally {
      spy.mockRestore();
    }
    expect(warnings.filter(each => each.includes('conflicting field'))).toEqual(
      [],
    );
  });

  it('sends no root fragment field, or root fragment instance alias, to the client', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      InstancesQueryServer,
      InstancesQuery,
      {},
    );
    // As the server answers the query text: the root fragment's `name` and
    // each instance's aliased picture.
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
    const [payload] = await collect(head);
    const user = me(payload);
    expect(Object.keys(user).sort()).toEqual([
      '__typename',
      'enlarged',
      'id',
      'thumbnail',
    ]);
    expect(JSON.stringify(payload.data)).not.toContain('pic@');
    expect(at(user.thumbnail, 'props', 'user').__id).toBe('4');
  });

  it("binds an RSC field's root fragment to the execution's Environment, whichever Environment reads it", async () => {
    const executing = createServer();
    const head = executeClientOperation(
      executing.environment,
      QueryServer,
      Query,
      {},
    );
    executing.sinks[0].next(ME);
    executing.sinks[0].complete();
    const [payload] = await collect(head);
    // A field component can read with another Environment of the same
    // request (a module holding another `createServerEnvironment` instance
    // after a hot reload, or a render outside the execution's):
    // `readServerFragment` reads through the reference's execution.
    const selector = getSelector(
      getFragment(PanelUserFragment),
      at(me(payload).panel, 'props', 'user'),
    );
    if (selector?.kind !== 'SingularReaderSelector') {
      throw new Error('Expected a singular reference.');
    }
    expect(createServer().environment).not.toBe(executing.environment);
    expect(getServerQueryExecution(selector.owner)?.environment).toBe(
      executing.environment,
    );
    expect(executing.environment.lookup(selector).data).toEqual({
      name: 'Ada',
    });
  });

  it('holds a payload until its server value settles, after the response ended', async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    let delivered = false;
    const head = executeClientOperation(
      environment,
      AsyncQueryServer,
      AsyncQuery,
      {},
    );
    void head.then(() => {
      delivered = true;
    });
    sinks[0].next(ME);
    sinks[0].complete();
    await flush();
    expect(delivered).toBe(false);
    open();
    const payloads = await collect(head);
    expect(payloads.map(payload => me(payload).late)).toEqual(['late Ada']);
  });

  it('places a held payload at the records it was published with, after another request changed them', async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    const held = executeClientOperation(
      environment,
      AsyncQueryServer,
      AsyncQuery,
      {},
    );
    sinks[0].next({data: {me: {id: 'A', name: 'Alpha'}}});
    sinks[0].complete();
    await flush();
    // Another request in the Environment points `me` at another record.
    const other = executeClientOperation(environment, QueryServer, Query, {});
    sinks[1].next({data: {me: {id: 'B', name: 'Beta'}}});
    sinks[1].complete();
    expect((await collect(other)).map(payload => me(payload).value)).toEqual([
      'value of Beta',
    ]);
    open();
    const payloads = await collect(held);
    expect(payloads.map(payload => me(payload))).toEqual([
      {id: 'A', late: 'late Alpha'},
    ]);
  });

  it('places a held payload at the records it was normalized with, when a Store subscriber runs another request first', async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    const asyncOperation = createOperationDescriptor(
      getRequest(AsyncQueryServer),
      {},
    );
    let other: ?Promise<?ClientOperationChunk> = null;
    // Notified when the payload is published, before the request sees it:
    // another request points `me` at another record first.
    const subscription = environment.subscribe(
      environment.lookup(asyncOperation.fragment),
      () => {
        if (other == null) {
          other = executeClientOperation(environment, QueryServer, Query, {});
          sinks[1].next({data: {me: {id: 'B', name: 'Beta'}}});
          sinks[1].complete();
        }
      },
    );
    const held = executeClientOperation(
      environment,
      AsyncQueryServer,
      AsyncQuery,
      {},
    );
    sinks[0].next({data: {me: {id: 'A', name: 'Alpha'}}});
    sinks[0].complete();
    subscription.dispose();
    if (other == null) {
      throw new Error('The subscriber did not run.');
    }
    expect((await collect(other)).map(payload => me(payload).value)).toEqual([
      'value of Beta',
    ]);
    open();
    expect((await collect(held)).map(payload => me(payload))).toEqual([
      {id: 'A', late: 'late Alpha'},
    ]);
  });

  it('sends a failed server value as null with a field error at its path', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      BrokenQueryServer,
      BrokenQuery,
      {},
    );
    sinks[0].next(ME);
    sinks[0].complete();
    const [payload] = await collect(head);
    expect(me(payload).broken).toBe(null);
    expect(payload.errors).toEqual([
      {message: 'broken value', path: ['me', 'broken']},
    ]);
  });

  it('sends a failed server value in a deferred payload with an error path relative to it', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      DeferBrokenQueryServer,
      DeferBrokenQuery,
      {},
    );
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[0].next({
      data: {id: '4', name: 'Ada'},
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestDeferBrokenQuery$defer$broken',
      path: ['me'],
    });
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads).toHaveLength(2);
    expect(payloads[1].path).toEqual(['me']);
    expect(at(payloads[1].data).broken).toBe(null);
    expect(payloads[1].errors).toEqual([
      {message: 'broken value', path: ['broken']},
    ]);
  });

  it('places a deferred payload at the selector it was normalized with', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      DeferQueryServer,
      DeferQuery,
      {},
    );
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[0].next({
      data: {id: '4', name: 'Ada'},
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestDeferQuery$defer$deferred',
      path: ['me'],
    });
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads).toHaveLength(2);
    expect(payloads[1].label).toBe(
      'ExecuteClientOperationTestDeferQuery$defer$deferred',
    );
    expect(payloads[1].path).toEqual(['me']);
    expect(payloads[1].extensions).toEqual({is_final: true});
    expect(at(payloads[1].data).value).toBe('value of Ada');
  });

  // The executor buffers an incremental payload that arrives before its
  // placeholder, and normalizes it with the payload that creates the
  // placeholder; a root payload drops what it buffered. Payloads leave in the
  // order they arrived, so the client's executor sees the same order.
  it('drops a deferred payload that arrived before the root payload, as the executor does', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      DeferQueryServer,
      DeferQuery,
      {},
    );
    // The final marker only on the last payload.
    const early: GraphQLSingularResponse = {
      data: {id: '4', name: 'Ada'},
      extensions: {is_final: false},
      label: 'ExecuteClientOperationTestDeferQuery$defer$deferred',
      path: ['me'],
    };
    sinks[0].next(early);
    sinks[0].next({...ME, extensions: {is_final: true}});
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads.map(payload => payload.label ?? null)).toEqual([null]);
  });

  it('places a nested deferred payload that arrives before its placeholder once it is normalized', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      NestedDeferQueryServer,
      NestedDeferQuery,
      {},
    );
    sinks[0].next({data: {me: {id: '4'}}, extensions: {is_final: false}});
    sinks[0].next({
      data: {id: '4', name: 'Ada'},
      label: 'ExecuteClientOperationTestOuter_user$defer$inner',
      path: ['me'],
    });
    sinks[0].next({
      data: {id: '4', name: 'Ada'},
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestNestedDeferQuery$defer$outer',
      path: ['me'],
    });
    sinks[0].complete();
    const payloads = await collect(head);
    // The inner payload follows the one holding its placeholder.
    expect(payloads.map(payload => payload.label ?? null)).toEqual([
      null,
      'ExecuteClientOperationTestNestedDeferQuery$defer$outer',
      'ExecuteClientOperationTestOuter_user$defer$inner',
    ]);
    expect(payloads[2].path).toEqual(['me']);
    expect(at(payloads[2].data).value).toBe('value of Ada');
    expect(payloads[1].extensions).toEqual({is_final: true});
  });

  it('keeps placeholders across an extensions-only payload, which is not a root payload', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      DeferQueryServer,
      DeferQuery,
      {},
    );
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[0].next({data: null, extensions: {is_final: false, trace: 't'}});
    sinks[0].next({
      data: {id: '4', name: 'Ada'},
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestDeferQuery$defer$deferred',
      path: ['me'],
    });
    sinks[0].complete();
    const payloads = await collect(head);
    // The extensions-only payload is forwarded with its extensions.
    expect(payloads[1]).toEqual({
      data: null,
      extensions: {is_final: false, trace: 't'},
    });
    const deferred = payloads[payloads.length - 1];
    expect(deferred.label).toBe(
      'ExecuteClientOperationTestDeferQuery$defer$deferred',
    );
    expect(at(deferred.data).value).toBe('value of Ada');
  });

  it('places a waiting payload with the payload that claims it, before a later root payload', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      NestedDeferQueryServer,
      NestedDeferQuery,
      {},
    );
    sinks[0].next({data: {me: {id: 'A'}}, extensions: {is_final: false}});
    sinks[0].next({
      data: {id: 'A', name: 'Alpha'},
      label: 'ExecuteClientOperationTestOuter_user$defer$inner',
      path: ['me'],
    });
    sinks[0].next({
      data: {id: 'A', name: 'Alpha'},
      label: 'ExecuteClientOperationTestNestedDeferQuery$defer$outer',
      path: ['me'],
    });
    sinks[0].next({data: {me: {id: 'B'}}, extensions: {is_final: true}});
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads.map(payload => payload.label ?? null)).toEqual([
      null,
      'ExecuteClientOperationTestNestedDeferQuery$defer$outer',
      'ExecuteClientOperationTestOuter_user$defer$inner',
      null,
    ]);
    expect(at(payloads[2].data).value).toBe('value of Alpha');
  });

  it("reads a deferred fragment with its placeholder's type when its payload has no __typename", async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      NodeDeferQueryServer,
      NodeDeferQuery,
      {},
    );
    sinks[0].next({
      data: {node: {__typename: 'User', id: '4'}},
      extensions: {is_final: false},
    });
    sinks[0].next({
      data: {id: '4', name: 'Ada'},
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestNodeDeferQuery$defer$user',
      path: ['node'],
    });
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads).toHaveLength(2);
    expect(at(payloads[1].data).value).toBe('value of Ada');
  });

  it('keeps the response path and type of a placeholder below an actor change', async () => {
    // The tests' compiler config does not enable actor changes, so the client
    // operation wraps `me` in one by hand, with a deferred inline fragment on
    // `User` below it.
    const {environment, sinks} = createServer();
    const clientNode = getRequest(DeferQuery);
    const deferredName: NormalizationSelection = {
      abstractKey: null,
      kind: 'InlineFragment',
      selections: [
        {alias: null, args: null, kind: 'ScalarField', name: 'name'},
      ],
      type: 'User',
    };
    const actorQuery: ConcreteRequest = {
      ...clientNode,
      operation: {
        ...clientNode.operation,
        selections: clientNode.operation.selections.map(
          (selection): NormalizationSelection =>
            selection.kind === 'LinkedField' && selection.name === 'me'
              ? {
                  kind: 'ActorChange',
                  linkedField: {
                    ...selection,
                    selections: selection.selections.map(
                      (inner): NormalizationSelection =>
                        inner.kind === 'Defer'
                          ? {...inner, selections: [deferredName]}
                          : inner,
                    ),
                  },
                }
              : selection,
        ),
      },
    };
    const head = executeClientOperation(
      environment,
      DeferQueryServer,
      actorQuery,
      {},
    );
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[0].next({
      data: {id: '4', name: 'Ada'},
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestDeferQuery$defer$deferred',
      path: ['me'],
    });
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads.map(payload => payload.label ?? null)).toEqual([
      null,
      'ExecuteClientOperationTestDeferQuery$defer$deferred',
    ]);
    expect(payloads[1].path).toEqual(['me']);
    expect(payloads[1].data).toEqual({name: 'Ada'});
  });

  it('reads no record of this Store below an actor change', async () => {
    // The actor's records are in its own Store. Record 7 here holds a value
    // that the same record's field below the actor change must not read.
    const {environment, sinks} = createServer();
    environment.commitUpdate(store => {
      store.create('7', 'User').setValue('stale', 'serverValue$secret');
    });
    const clientNode = getRequest(DeferQuery);
    const id: NormalizationSelection = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'id',
    };
    const actorQuery: ConcreteRequest = {
      ...clientNode,
      operation: {
        ...clientNode.operation,
        selections: clientNode.operation.selections.map(
          (selection): NormalizationSelection =>
            selection.kind === 'LinkedField' && selection.name === 'me'
              ? {
                  kind: 'ActorChange',
                  linkedField: {
                    ...selection,
                    selections: [
                      id,
                      {
                        alias: null,
                        args: null,
                        concreteType: 'User',
                        kind: 'LinkedField',
                        name: 'friend',
                        plural: false,
                        selections: [
                          id,
                          {
                            alias: 'secret',
                            args: null,
                            kind: 'ScalarField',
                            name: 'serverValue$secret',
                          },
                        ],
                        storageKey: null,
                      },
                    ],
                  },
                }
              : selection,
        ),
      },
    };
    const head = executeClientOperation(
      environment,
      DeferQueryServer,
      actorQuery,
      {},
    );
    sinks[0].next({
      data: {me: {friend: {id: '7'}, id: '4', name: 'Ada'}},
      extensions: {is_final: true},
    });
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads[0].data).toEqual({me: {friend: {id: '7'}, id: '4'}});
  });

  it('projects a deferred payload at the placeholder of the latest root payload', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      DeferQueryServer,
      DeferQuery,
      {},
    );
    sinks[0].next({
      data: {me: {id: 'A', name: 'Alpha'}},
      extensions: {is_final: false},
    });
    // A second root payload, e.g. a network layer's replacement of a
    // cached one, points `me` at another record.
    sinks[0].next({
      data: {me: {id: 'B', name: 'Beta'}},
      extensions: {is_final: false},
    });
    sinks[0].next({
      data: {id: 'B', name: 'Beta'},
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestDeferQuery$defer$deferred',
      path: ['me'],
    });
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads).toHaveLength(3);
    expect(at(payloads[2].data).value).toBe('value of Beta');
  });

  it("delivers a deferred payload inside an @module operation in the same response as its module's data", async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      ModuleDeferQueryServer,
      ModuleDeferQuery,
      {},
    );
    sinks[0].next([
      {
        data: {
          me: {
            id: '4',
            name: 'Ada',
            nameRenderer: {
              __module_component_ExecuteClientOperationTestModuleDeferQuery:
                '../RelayHandoffTestPlainRenderer.react',
              __module_operation_ExecuteClientOperationTestModuleDeferQuery:
                'ExecuteClientOperationTestDeferredPlain_name$normalization.graphql',
              __typename: 'PlainUserNameRenderer',
            },
          },
        },
        extensions: {is_final: false},
      },
      {
        data: {plaintext: 'Ada'},
        extensions: {is_final: true},
        label: 'ExecuteClientOperationTestDeferredPlain_name$defer$plaintext',
        path: ['me', 'nameRenderer'],
      },
    ]);
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads.map(payload => payload.label ?? null)).toEqual([
      null,
      'ExecuteClientOperationTestDeferredPlain_name$defer$plaintext',
    ]);
    expect(at(payloads[1].data).plaintext).toBe('Ada');
  });

  it("keeps a deferred payload's field errors at what the client reads, relative to its path", async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      NestedDeferQueryServer,
      NestedDeferQuery,
      {},
    );
    sinks[0].next({data: {me: {id: '4'}}, extensions: {is_final: false}});
    sinks[0].next({
      data: {id: '4', name: null},
      errors: [
        // Relative to the payload's path, as the executor reads them.
        {message: 'name failed', path: ['name']},
        // A field the client does not read.
        {message: 'server-only', path: ['secret']},
      ],
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestNestedDeferQuery$defer$outer',
      path: ['me'],
    });
    sinks[0].complete();
    const payloads = await collect(head);
    expect(payloads[1].errors).toEqual([
      {message: 'name failed', path: ['name']},
    ]);
    expect(at(payloads[1].data).name).toBe(null);
  });

  // Each item's inner deferred payload arrives before the item: it waits for
  // exactly that item.
  it('places many inner payloads that arrive before their streamed items', async () => {
    const count = 24;
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      NestedStreamQueryServer,
      NestedStreamQuery,
      {},
    );
    sinks[0].next({
      data: {me: {friends: {edges: []}, id: '4'}},
      extensions: {is_final: false},
    });
    const items = Array.from({length: count}, (_, index) => index);
    items.forEach(index =>
      sinks[0].next({
        data: {id: `n${index}`, name: `N${index}`},
        label: 'ExecuteClientOperationTestNestedStreamQuery$defer$inner',
        path: ['me', 'friends', 'edges', index, 'node'],
      }),
    );
    items.forEach(index =>
      sinks[0].next({
        data: {
          node: {__typename: 'User', id: `n${index}`, name: `N${index}`},
        },
        extensions: {is_final: index === count - 1},
        label: 'ExecuteClientOperationTestNestedStreamQuery$stream$items',
        path: ['me', 'friends', 'edges', index],
      }),
    );
    sinks[0].complete();
    const payloads = await collect(head);
    const inner = payloads.filter(
      payload =>
        payload.label ===
        'ExecuteClientOperationTestNestedStreamQuery$defer$inner',
    );
    expect(inner.map(payload => at(payload.data).value)).toEqual(
      items.map(index => `value of N${index}`),
    );
    expect(payloads).toHaveLength(1 + 2 * count);
  });

  it.each([
    [
      'graphql-js 17',
      [
        {
          data: {me: {id: '4'}},
          hasNext: true,
          pending: [
            {
              id: '0',
              label: 'ExecuteClientOperationTestNestedDeferQuery$defer$outer',
              path: ['me'],
            },
          ],
        },
        {
          completed: [{id: '0'}],
          hasNext: false,
          incremental: [
            {
              data: {id: '4', name: null},
              errors: [
                {message: 'name failed', path: ['me', 'name']},
                {message: 'server-only', path: ['me', 'secret']},
              ],
              id: '0',
            },
          ],
        },
      ],
    ],
    [
      'graphql-js 16',
      [
        {data: {me: {id: '4'}}, hasNext: true},
        {
          data: {id: '4', name: null},
          errors: [
            {message: 'name failed', path: ['me', 'name']},
            {message: 'server-only', path: ['me', 'secret']},
          ],
          hasNext: false,
          label: 'ExecuteClientOperationTestNestedDeferQuery$defer$outer',
          path: ['me'],
        },
      ],
    ],
  ])(
    "delivers a deferred fragment's GraphQL error from a %s response where the client reads it",
    async (_name, responses) => {
      const {environment, sinks} = createServer();
      const head = executeClientOperation(
        environment,
        NestedDeferQueryServer,
        NestedDeferQuery,
        {},
      );
      responses.forEach(response => sinks[0].next(response));
      sinks[0].complete();
      const payloads = await collect(head);
      expect(payloads[1].errors).toEqual([
        {message: 'name failed', path: ['name']},
      ]);
      // The client's executor reads the error at the field.
      const client = new Environment({
        network: Network.create(() =>
          Observable.create(sink => {
            payloads.forEach(payload => sink.next(payload));
            sink.complete();
          }),
        ),
        store: new Store(new RecordSource()),
      });
      const operation = createOperationDescriptor(NestedDeferQuery, {});
      await client.execute({operation}).toPromise();
      const record = client.getStore().getSource().get('4');
      if (record == null) {
        throw new Error('Expected the user record.');
      }
      expect(RelayModernRecord.getErrors(record, 'name')).toEqual([
        expect.objectContaining({message: 'name failed'}),
      ]);
    },
  );

  // The projection that resumes once the outer module loads finds the inner
  // module, then fails at the server value: the request was aborted.
  it('handles a nested @module operation that fails to load after the request was aborted', async () => {
    const open = closeGate();
    let releaseOuter = () => {};
    const outer = new Promise<void>(resolve => {
      releaseOuter = resolve;
    });
    let outerLoaded = false;
    const innerLoads: Array<(error: Error) => void> = [];
    // A module is named by its provider function.
    const isOuter = (reference: unknown) =>
      String(reference).includes('ExecuteClientOperationTestOuterModule_name');
    const {environment, sinks} = createServer(undefined, undefined, {
      get: reference =>
        isOuter(reference) && outerLoaded ? OuterModuleNormalization : null,
      load: reference =>
        isOuter(reference)
          ? outer.then(() => {
              outerLoaded = true;
              return OuterModuleNormalization;
            })
          : new Promise((_resolve, reject) => {
              innerLoads.push(reject);
            }),
    });
    const controller = createAbortController();
    const outcome = collect(
      executeClientOperation(
        environment,
        NestedModuleQueryServer,
        NestedModuleQuery,
        {},
        {signal: controller.signal},
      ),
    ).then(
      () => null,
      (error: Error) => error.message,
    );
    sinks[0].next({
      data: {
        me: {
          id: '4',
          name: 'Ada',
          nameRenderer: {
            __module_component_ExecuteClientOperationTestNestedModuleQuery:
              '../RelayHandoffTestPlainRenderer.react',
            __module_operation_ExecuteClientOperationTestNestedModuleQuery:
              'ExecuteClientOperationTestOuterModule_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            user: {
              id: '5',
              nameRenderer: {
                __module_component_ExecuteClientOperationTestOuterModule_name:
                  '../RelayHandoffTestPlainRenderer.react',
                __module_operation_ExecuteClientOperationTestOuterModule_name:
                  'ExecuteClientOperationTestPlain_name$normalization.graphql',
                __typename: 'PlainUserNameRenderer',
                plaintext: 'Ada',
              },
            },
          },
        },
      },
    });
    await flush();
    controller.abort();
    releaseOuter();
    await flush();
    expect(innerLoads).toHaveLength(1);
    innerLoads.forEach(reject => reject(new Error('Inner module failed.')));
    // Jest fails the test on a rejection no handler takes; it sees one only
    // once the microtask queue drains.
    await new Promise<void>(resolve =>
      jest
        .requireActual<{setImmediate: (callback: () => void) => unknown}>(
          'timers',
        )
        .setImmediate(resolve),
    );
    expect(await outcome).toBe(
      'executeClientOperation: The request was cancelled.',
    );
    open();
  });

  it('drops a deferred payload no placeholder claims, as the executor does', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      DeferQueryServer,
      DeferQuery,
      {},
    );
    const orphan: GraphQLSingularResponse = {
      data: {id: '4', name: 'Ada'},
      label: 'ExecuteClientOperationTestDeferQuery$defer$deferred',
      path: ['elsewhere'],
    };
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[0].next(orphan);
    sinks[0].complete();
    expect((await collect(head)).map(payload => payload.label ?? null)).toEqual(
      [null],
    );
  });

  it('follows conditions and fragment spreads with their arguments', async () => {
    const {environment, sinks} = createServer();
    const card: NormalizationSplitOperation = {
      argumentDefinitions: [
        {defaultValue: null, kind: 'LocalArgument', name: 'show'},
      ],
      kind: 'SplitOperation',
      name: 'Card_user$normalization',
      selections: [
        {
          condition: 'show',
          kind: 'Condition',
          passingValue: true,
          selections: [scalar('bio')],
        },
      ],
    };
    // The operation declares `hidden`, false by default, in its server request
    // and its client artifact alike, so the client reads no `nickname`.
    const declareHidden = (node: ConcreteRequest): ConcreteRequest => ({
      ...node,
      operation: {
        ...node.operation,
        argumentDefinitions: [
          ...node.operation.argumentDefinitions,
          {defaultValue: false, kind: 'LocalArgument', name: 'hidden'},
        ],
      },
    });
    const client = withSelections(declareHidden(getRequest(Query)), [
      {
        alias: null,
        args: null,
        concreteType: 'User',
        kind: 'LinkedField',
        name: 'me',
        plural: false,
        selections: [
          scalar('id'),
          scalar('name'),
          {
            condition: 'hidden',
            kind: 'Condition',
            passingValue: true,
            selections: [scalar('nickname')],
          },
          {
            args: [{kind: 'Literal', name: 'show', value: true}],
            fragment: card,
            kind: 'FragmentSpread',
          },
        ],
        storageKey: null,
      },
    ]);
    const head = executeClientOperation(
      environment,
      declareHidden(getRequest(QueryServer)),
      client,
      {},
    );
    sinks[0].next({
      data: {me: {bio: 'b', id: '4', name: 'Ada', nickname: 'n'}},
    });
    sinks[0].complete();
    const [payload] = await collect(head);
    expect(payload.data).toEqual({me: {bio: 'b', id: '4', name: 'Ada'}});
  });

  it("reads an inline fragment only for the object's type, by its concrete type or abstract key", async () => {
    const client = withSelections(getRequest(Query), [
      {
        alias: null,
        args: null,
        concreteType: null,
        kind: 'LinkedField',
        name: 'node',
        plural: false,
        selections: [
          scalar('__typename'),
          scalar('id'),
          {
            abstractKey: null,
            kind: 'InlineFragment',
            selections: [scalar('name')],
            type: 'User',
          },
          {
            abstractKey: '__isActor',
            kind: 'InlineFragment',
            selections: [
              {abstractKey: '__isActor', kind: 'TypeDiscriminator'},
              scalar('handle'),
            ],
            type: 'Actor',
          },
        ],
        storageKey: null,
      },
    ]);
    // A Page's `name` and `handle` are a root fragment's: the client reads
    // `name` only on a User, and `handle` only on an Actor.
    const project = async (node: {readonly [key: string]: unknown}) => {
      const {environment, sinks} = createServer();
      const head = executeClientOperation(environment, QueryServer, client, {});
      sinks[0].next({data: {node}});
      sinks[0].complete();
      const [payload] = await collect(head);
      return payload.data;
    };
    expect(
      await project({__typename: 'Page', handle: 'h', id: 'p1', name: 'n'}),
    ).toEqual({node: {__typename: 'Page', id: 'p1'}});
    expect(
      await project({
        __isActor: 'User',
        __typename: 'User',
        handle: 'h',
        id: '4',
        name: 'Ada',
      }),
    ).toEqual({
      node: {
        __isActor: 'User',
        __typename: 'User',
        handle: 'h',
        id: '4',
        name: 'Ada',
      },
    });
  });

  it('keeps only the errors at what the client reads: below a null and without a path too', async () => {
    const {environment, sinks} = createServer();
    const client = withSelections(getRequest(Query), [
      {
        alias: null,
        args: null,
        concreteType: 'User',
        kind: 'LinkedField',
        name: 'me',
        plural: false,
        selections: [
          scalar('id'),
          scalar('name'),
          {
            alias: null,
            args: null,
            concreteType: 'User',
            kind: 'LinkedField',
            name: 'friends',
            plural: true,
            selections: [scalar('name')],
            storageKey: null,
          },
        ],
        storageKey: null,
      },
    ]);
    const head = executeClientOperation(environment, QueryServer, client, {});
    sinks[0].next({
      data: {me: {email: null, friends: null, id: '4', name: null}},
      errors: [
        {message: 'name', path: ['me', 'name']},
        // A field only the server reads.
        {message: 'email', path: ['me', 'email']},
        // The client attaches it to the null above.
        {message: 'under null', path: ['me', 'friends', 0, 'name']},
        {message: 'request'},
      ],
    });
    sinks[0].complete();
    const [payload] = await collect(head);
    expect((payload.errors ?? []).map(error => error.message)).toEqual([
      'name',
      'under null',
      'request',
    ]);
    expect(me(payload)).toEqual({friends: null, id: '4', name: null});
  });

  it('projects each deferred payload with the variables of the placeholder at its path', async () => {
    // One deferred fragment, spread with different arguments at two paths
    // that reach the same record: each payload reads the value of its own
    // arguments.
    const {environment, sinks} = createServer();
    environment.commitUpdate(store => {
      const user = store.create('4', 'User');
      user.setValue('small', 'serverValue$picture', {size: 32});
      user.setValue('large', 'serverValue$picture', {size: 64});
    });
    const card: NormalizationSplitOperation = {
      argumentDefinitions: [
        {defaultValue: null, kind: 'LocalArgument', name: 'size'},
      ],
      kind: 'SplitOperation',
      name: 'Card_user$normalization',
      selections: [
        {
          if: null,
          kind: 'Defer',
          label: 'Card_user$defer$picture',
          selections: [
            {
              alias: 'picture',
              args: [{kind: 'Variable', name: 'size', variableName: 'size'}],
              kind: 'ScalarField',
              name: 'serverValue$picture',
            },
          ],
        },
      ],
    };
    const user = (name: string, size: number): NormalizationSelection => ({
      alias: null,
      args: null,
      concreteType: 'User',
      kind: 'LinkedField',
      name,
      plural: false,
      selections: [
        scalar('id'),
        {
          args: [{kind: 'Literal', name: 'size', value: size}],
          fragment: card,
          kind: 'FragmentSpread',
        },
      ],
      storageKey: null,
    });
    const client = withSelections(getRequest(Query), [
      user('me', 32),
      user('author', 64),
    ]);
    const head = executeClientOperation(environment, QueryServer, client, {});
    sinks[0].next({
      data: {author: {id: '4'}, me: {id: '4', name: 'Ada'}},
      extensions: {is_final: false},
    });
    ['me', 'author'].forEach((field, index) =>
      sinks[0].next({
        data: {},
        extensions: {is_final: index === 1},
        label: 'Card_user$defer$picture',
        path: [field],
      }),
    );
    sinks[0].complete();
    const payloads = await collect(head);
    expect(
      payloads.slice(1).map(payload => [payload.path, payload.data]),
    ).toEqual([
      [['me'], {picture: 'small'}],
      [['author'], {picture: 'large'}],
    ]);
  });

  it('fails the request when an @module operation does not load', async () => {
    const {environment, sinks} = createServer(undefined, undefined, {
      get: () => null,
      load: () => Promise.resolve(null),
    });
    const head = executeClientOperation(
      environment,
      ModuleQueryServer,
      ModuleQuery,
      {},
    );
    sinks[0].next({
      data: {
        me: {
          id: '4',
          name: 'Ada',
          nameRenderer: {
            __module_component_ExecuteClientOperationTestModuleQuery:
              '../RelayHandoffTestPlainRenderer.react',
            __module_operation_ExecuteClientOperationTestModuleQuery:
              'ExecuteClientOperationTestPlain_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            plaintext: 'Ada',
          },
        },
      },
    });
    sinks[0].complete();
    await expect(collect(head)).rejects.toThrow(
      'The `@module` operation of `ExecuteClientOperationTestModuleQuery` did not load.',
    );
  });

  it('fails the request on a deferred fragment that failed, as the executor does', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      DeferQueryServer,
      DeferQuery,
      {},
    );
    sinks[0].next({...ME, extensions: {is_final: false}});
    sinks[0].next({
      data: null,
      errors: [{message: 'No value.', path: ['value']}],
      extensions: {is_final: true},
      label: 'ExecuteClientOperationTestDeferQuery$defer$deferred',
      path: ['me'],
    });
    sinks[0].complete();
    await expect(collect(head)).rejects.toThrow('No value.');
  });

  it('shares one network execution between identical queries; each caller owns its values', async () => {
    const {calls, environment, sinks} = createServer();
    const first = executeClientOperation(environment, QueryServer, Query, {});
    const second = executeClientOperation(environment, QueryServer, Query, {});
    sinks[0].next(ME);
    sinks[0].complete();
    const [a] = await collect(first);
    const [b] = await collect(second);
    expect(calls).toEqual(['ExecuteClientOperationTestQuery']);
    expect(me(a).value).toBe('value of Ada');
    expect(me(b).value).toBe('value of Ada');
    const ownerA = at(me(a).panel, 'props', 'user')[FRAGMENT_OWNER_KEY];
    const ownerB = at(me(b).panel, 'props', 'user')[FRAGMENT_OWNER_KEY];
    expect(ownerA).not.toBe(undefined);
    expect(ownerA).not.toBe(ownerB);
  });

  it('gives a later deduped subscriber the facts of the execution it joined, also when another Environment saw the same response object', async () => {
    const a = createServer();
    // Its records have other IDs.
    const b = createServer(undefined, (fieldValue, typeName) =>
      typeof fieldValue.id === 'string' ? `B:${fieldValue.id}` : undefined,
    );
    const first = executeClientOperation(a.environment, QueryServer, Query, {});
    const other = executeClientOperation(b.environment, QueryServer, Query, {});
    // One response object, as a caching network layer may pass it on.
    const response = {data: {me: {id: '4', name: 'Ada'}}};
    a.sinks[0].next(response);
    b.sinks[0].next(response);
    // Joins A's open execution and replays its payloads.
    const later = executeClientOperation(a.environment, QueryServer, Query, {});
    a.sinks[0].complete();
    b.sinks[0].complete();
    const [joined] = await collect(later);
    expect(a.calls).toEqual(['ExecuteClientOperationTestQuery']);
    expect(me(joined).value).toBe('value of Ada');
    expect(me(joined).panel).not.toBe(undefined);
    const [own] = await collect(first);
    const [theirs] = await collect(other);
    expect(me(own).value).toBe('value of Ada');
    expect(me(theirs).value).toBe('value of Ada');
  });

  it('keeps a deduped caller going when the caller that started the execution aborts before its first payload', async () => {
    const {calls, environment, sinks, unsubscribed} = createServer();
    const starter = createAbortController();
    const joiner = createAbortController();
    const first = executeClientOperation(
      environment,
      QueryServer,
      Query,
      {},
      {signal: starter.signal},
    );
    const second = executeClientOperation(
      environment,
      QueryServer,
      Query,
      {},
      {signal: joiner.signal},
    );
    starter.abort();
    await expect(collect(first)).rejects.toThrow(
      'executeClientOperation: The request was cancelled.',
    );
    // The network execution stays open for the other caller.
    expect(unsubscribed).toEqual([]);
    sinks[0].next(ME);
    sinks[0].complete();
    const [payload] = await collect(second);
    expect(calls).toEqual(['ExecuteClientOperationTestQuery']);
    expect(me(payload).value).toBe('value of Ada');
  });

  it('executes identical mutations twice, never deduped', async () => {
    const {calls, environment, sinks} = createServer();
    const variables = {input: {newName: 'Ada'}};
    const first = executeClientOperation(
      environment,
      MutationServer,
      Mutation,
      variables,
    );
    const second = executeClientOperation(
      environment,
      MutationServer,
      Mutation,
      variables,
    );
    expect(calls).toEqual([
      'ExecuteClientOperationTestMutation',
      'ExecuteClientOperationTestMutation',
    ]);
    const response = {
      data: {
        actorNameChange: {
          actor: {__typename: 'User', id: '4', name: 'Ada'},
        },
      },
    };
    sinks.forEach(sink => {
      sink.next(response);
      sink.complete();
    });
    const results = await Promise.all([collect(first), collect(second)]);
    results.forEach(payloads => {
      expect(payloads).toHaveLength(1);
      expect(at(payloads[0].data, 'actorNameChange', 'actor').value).toBe(
        'value of Ada',
      );
    });
  });

  it('places each mutation execution with its own facts, also for one shared response object', async () => {
    const {calls, environment, sinks} = createServer();
    const variables = {input: {newName: 'Ada'}};
    const first = executeClientOperation(
      environment,
      MutationServer,
      Mutation,
      variables,
    );
    const second = executeClientOperation(
      environment,
      MutationServer,
      Mutation,
      variables,
    );
    expect(calls).toHaveLength(2);
    const response = {
      data: {
        actorNameChange: {
          actor: {__typename: 'User', id: '4', name: 'Ada'},
        },
      },
    };
    sinks.forEach(sink => {
      sink.next(response);
      sink.complete();
    });
    const results = await Promise.all([collect(first), collect(second)]);
    const owners = results.map(payloads => {
      expect(payloads).toHaveLength(1);
      const actor = at(payloads[0].data, 'actorNameChange', 'actor');
      expect(actor.value).toBe('value of Ada');
      return at(actor.panel, 'props', 'user')[FRAGMENT_OWNER_KEY];
    });
    expect(owners[0]).not.toBe(undefined);
    expect(owners[0]).not.toBe(owners[1]);
  });

  it('rejects when aborted while a value is pending; the value then writes nothing', async () => {
    const open = closeGate();
    const {environment, sinks} = createServer();
    const controller = createAbortController();
    const head = executeClientOperation(
      environment,
      AsyncQueryServer,
      AsyncQuery,
      {},
      {signal: controller.signal},
    );
    sinks[0].next(ME);
    sinks[0].complete();
    await flush();
    controller.abort();
    await expect(collect(head)).rejects.toThrow(
      'executeClientOperation: The request was cancelled.',
    );
    open();
    await flush();
    const record = environment.getStore().getSource().get('4');
    const values =
      record == null
        ? []
        : RelayModernRecord.getFields(record)
            .filter(key => key.startsWith('serverValue$'))
            .map(key => RelayModernRecord.getValue(record, key));
    expect(values).toHaveLength(1);
    expect(values[0]).toBeInstanceOf(RelayServerValue);
  });

  it('unsubscribes the network when aborted before the response ends', async () => {
    const {environment, unsubscribed} = createServer();
    const controller = createAbortController();
    const head = executeClientOperation(
      environment,
      QueryServer,
      Query,
      {},
      {
        signal: controller.signal,
      },
    );
    controller.abort();
    await expect(collect(head)).rejects.toThrow(
      'executeClientOperation: The request was cancelled.',
    );
    expect(unsubscribed).toEqual(['ExecuteClientOperationTestQuery']);
  });

  it('rejects a response that ends without data', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(environment, QueryServer, Query, {});
    sinks[0].complete();
    await expect(collect(head)).rejects.toThrow(
      'executeClientOperation: `ExecuteClientOperationTestQuery` completed without data.',
    );
  });

  it("passes an @module selection's data through, normalized by the server's operation loader", async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      ModuleQueryServer,
      ModuleQuery,
      {},
    );
    const renderer = {
      __module_component_ExecuteClientOperationTestModuleQuery:
        '../RelayHandoffTestPlainRenderer.react',
      __module_operation_ExecuteClientOperationTestModuleQuery:
        'ExecuteClientOperationTestPlain_name$normalization.graphql',
      __typename: 'PlainUserNameRenderer',
      plaintext: 'Ada',
    };
    sinks[0].next({
      data: {me: {id: '4', name: 'Ada', nameRenderer: renderer}},
    });
    sinks[0].complete();
    const [payload] = await collect(head);
    expect(me(payload).value).toBe('value of Ada');
    expect(me(payload).nameRenderer).toEqual(renderer);
  });

  it("projects an @module selection with the operation its loader loads, when the loader's get stays null", async () => {
    let loads = 0;
    const {environment, sinks} = createServer(undefined, undefined, {
      get: () => null,
      load: reference => {
        loads++;
        // Ends a projection that would load it again on every pass.
        return loads > 10
          ? Promise.reject(new Error('Loaded again and again.'))
          : Promise.resolve(moduleNormalization(reference));
      },
    });
    const head = executeClientOperation(
      environment,
      ModuleQueryServer,
      ModuleQuery,
      {},
    );
    const renderer = {
      __module_component_ExecuteClientOperationTestModuleQuery:
        '../RelayHandoffTestPlainRenderer.react',
      __module_operation_ExecuteClientOperationTestModuleQuery:
        'ExecuteClientOperationTestPlain_name$normalization.graphql',
      __typename: 'PlainUserNameRenderer',
      plaintext: 'Ada',
    };
    sinks[0].next({
      data: {me: {id: '4', name: 'Ada', nameRenderer: renderer}},
    });
    sinks[0].complete();
    const [payload] = await collect(head);
    expect(me(payload).nameRenderer).toEqual(renderer);
    // The server's own normalization loads it once, and the projection once.
    expect(loads).toBe(2);
  });

  it('fails the request on an already normalized payload, which cannot be projected', async () => {
    const {environment, sinks} = createServer();
    const head = executeClientOperation(environment, QueryServer, Query, {});
    sinks[0].next({
      data: {'4': {__id: '4', __typename: 'User', name: 'Ada'}},
      extensions: {is_normalized: true},
    });
    sinks[0].complete();
    await expect(collect(head)).rejects.toThrow('cannot be projected');
  });

  it('fails the request when its projection throws', async () => {
    const {environment, sinks} = createServer();
    // Only the projection reads `getDataID()`; the server's normalizer has
    // its own.
    jest.spyOn(environment, 'getDataID').mockReturnValue(() => {
      throw new Error('getDataID failed.');
    });
    const head = executeClientOperation(environment, QueryServer, Query, {});
    sinks[0].next({data: {me: {id: '4', name: 'Ada'}}});
    sinks[0].complete();
    await expect(collect(head)).rejects.toThrow('getDataID failed.');
  });

  it('runs on an actor-specific Environment', async () => {
    const log: NetworkLog = {calls: [], sinks: [], unsubscribed: []};
    const rsc = createRscHandlerProvider();
    const environment = new MultiActorEnvironment({
      createNetworkForActor: () => createNetwork(log),
      handlerProvider: rsc.handlerProvider,
      isServer: true,
    }).forActor(getActorIdentifier('actor'));
    rsc.bind(environment);
    const head = executeClientOperation(environment, QueryServer, Query, {});
    log.sinks[0].next(ME);
    log.sinks[0].complete();
    const [payload] = await collect(head);
    expect(me(payload).value).toBe('value of Ada');
  });

  it('keeps two actors of one MultiActorEnvironment apart', async () => {
    const log: NetworkLog = {calls: [], sinks: [], unsubscribed: []};
    const rsc = createRscHandlerProvider();
    const multiActor = new MultiActorEnvironment({
      createNetworkForActor: () => createNetwork(log),
      handlerProvider: rsc.handlerProvider,
      isServer: true,
    });
    const alice = multiActor.forActor(getActorIdentifier('alice'));
    const bob = multiActor.forActor(getActorIdentifier('bob'));
    rsc.bind(alice);
    rsc.bind(bob);
    const aliceHead = executeClientOperation(alice, QueryServer, Query, {});
    const bobHead = executeClientOperation(bob, QueryServer, Query, {});
    // The same record ID, with each actor's own data.
    log.sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Ada'}}});
    log.sinks[0].complete();
    log.sinks[1].next({
      data: {me: {__typename: 'User', id: '4', name: 'Grace'}},
    });
    log.sinks[1].complete();
    const [forAlice] = await collect(aliceHead);
    const [forBob] = await collect(bobHead);
    expect(me(forAlice).value).toBe('value of Ada');
    expect(me(forBob).value).toBe('value of Grace');
    expect(at(me(forAlice).panel, 'props', 'user').__id).toBe('4');
    const name = (environment: typeof alice) => {
      const record = environment.getStore().getSource().get('4');
      return record == null ? null : RelayModernRecord.getValue(record, 'name');
    };
    expect(name(alice)).toBe('Ada');
    expect(name(bob)).toBe('Grace');
  });

  it('fails before any I/O on an Environment created without the rsc handler', async () => {
    const log: NetworkLog = {calls: [], sinks: [], unsubscribed: []};
    const environment = new Environment({
      isServer: true,
      network: createNetwork(log),
      store: new Store(new RecordSource()),
    });
    await expect(
      executeClientOperation(environment, QueryServer, Query, {}),
    ).rejects.toThrow(
      'executeClientOperation: `ExecuteClientOperationTestQuery` has RSC ' +
        'fields or server values, but its Environment has no `rsc` handler',
    );
    expect(log.calls).toEqual([]);
  });

  it('keeps the RSC fields an Environment executed to that Environment', async () => {
    const first = createServer();
    const head = executeClientOperation(
      first.environment,
      QueryServer,
      Query,
      {},
    );
    first.sinks[0].next(ME);
    first.sinks[0].complete();
    await collect(head);
    // Another server Environment never executed the query, so its `rsc`
    // handle does not know the field.
    const second = createServer();
    second.environment.commitPayload(
      createOperationDescriptor(QueryServer, {}),
      ME.data,
    );
    const record = (environment: Environment) =>
      JSON.stringify(environment.getStore().getSource().get('4'));
    expect(record(first.environment)).not.toContain('Unknown RSC field');
    expect(record(second.environment)).toContain('Unknown RSC field');
  });

  // One payload holds back for all its pending values at once, and is placed
  // again once, however they settle.
  it('places one payload of many pending values with work linear in them', async () => {
    const run = async (count: number) => {
      const {environment, sinks, source} = createServer();
      const names = Array.from(
        {length: count},
        (_, index) => `s${count}-${index}`,
      );
      const head = executeClientOperation(
        environment,
        StaggeredQueryServer,
        StaggeredQuery,
        {},
      );
      const raw = {
        data: {
          me: {
            friends: {
              edges: names.map(name => ({
                node: {__typename: 'User', id: name, name},
              })),
            },
            id: '4',
          },
        },
      };
      sinks[0].next(raw);
      sinks[0].complete();
      await flush();
      // Settled one by one, last first.
      for (const name of [...names].reverse()) {
        releaseStaggered(name);
        await flush();
      }
      const payloads = await collect(head);
      expect(payloads).toHaveLength(1);
      const edges = at(me(payloads[0]), 'friends').edges;
      const values = (Array.isArray(edges) ? edges : []).map(
        edge => at(edge, 'node').staggered,
      );
      expect(values).toEqual(names.map(name => `staggered ${name}`));
      return {reads: source.reads};
    };
    const small = await run(24);
    const large = await run(48);
    expect(large.reads / small.reads).toBeLessThan(2.2);
  });

  // While the request is open, Store updates to records that hold no delivered
  // value leave the delivered values as they are.
  it('keeps delivered RSC field values while unrelated Store updates arrive', async () => {
    const count = 24;
    const open = closeGate();
    const {environment, sinks} = createServer();
    const head = executeClientOperation(
      environment,
      WatchedQueryServer,
      WatchedQuery,
      {},
    );
    sinks[0].next({
      data: {
        me: {
          friends: {
            edges: Array.from({length: count}, (_, index) => ({
              node: {__typename: 'User', id: `w${index}`, name: `W${index}`},
            })),
          },
          id: '4',
          name: 'Ada',
        },
      },
    });
    sinks[0].complete();
    await flush();
    // Updates to records holding no delivered value, while the async value
    // keeps the request open.
    for (let index = 0; index < 10; index++) {
      environment.commitUpdate(store => {
        store.create(`unrelated:${index}`, 'User');
      });
    }
    open();
    const payloads = await collect(head);
    const edges = at(me(payloads[0]), 'friends').edges;
    expect(Array.isArray(edges) ? edges.length : 0).toBe(count);
  });

  // The handoff's per-request projection of server values follows each
  // payload, not the accumulated response (as for a server query).
  it('delivers a value per streamed item with work linear in the items', async () => {
    const run = async (count: number) => {
      const {environment, sinks, source} = createServer();
      const head = executeClientOperation(
        environment,
        StreamQueryServer,
        StreamQuery,
        {},
      );
      const visits = RelayServerHandoff.visitCount;
      const node = (index: number) => ({
        cursor: String(index),
        node: {__typename: 'User', id: `u${index}`, name: `F${index}`},
      });
      sinks[0].next({
        data: {
          me: {
            friends: {edges: [node(0)]},
            id: '4',
          },
        },
        extensions: {is_final: false},
      });
      for (let index = 1; index < count; index++) {
        sinks[0].next({
          data: node(index),
          extensions: {is_final: index === count - 1},
          label: 'ExecuteClientOperationTestStreamQuery$stream$edges',
          path: ['me', 'friends', 'edges', index],
        });
      }
      sinks[0].complete();
      const payloads = await collect(head);
      const edges = at(me(payloads[0]), 'friends').edges;
      const values = [
        ...(Array.isArray(edges) ? edges : []).map(
          edge => at(edge, 'node').value,
        ),
        ...payloads.slice(1).map(payload => at(payload.data, 'node').value),
      ];
      return {
        reads: source.reads,
        values,
        visits: RelayServerHandoff.visitCount - visits,
      };
    };
    const small = await run(100);
    const large = await run(200);
    expect(small.values).toHaveLength(100);
    expect(large.values).toHaveLength(200);
    expect(
      large.values.every((value, index) => value === `value of F${index}`),
    ).toBe(true);
    expect(large.visits / small.visits).toBeLessThan(2.2);
    // Every record read, the placement's included (and its second pass
    // once each pending value settles).
    expect(large.reads / small.reads).toBeLessThan(2.2);
  });
});
