/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 * @format
 * @oncall relay
 */

'use strict';

import type {RelayHandoffOptions} from '../installRelayHandoff';
import type {RelayServerHandoffTestModule_user$key} from './__generated__/RelayServerHandoffTestModule_user.graphql';
import type {useRelayHandoffTestAbstract_user$key} from './__generated__/useRelayHandoffTestAbstract_user.graphql';
import type {useRelayHandoffTestActors_user$key} from './__generated__/useRelayHandoffTestActors_user.graphql';
import type {useRelayHandoffTestCard_user$key} from './__generated__/useRelayHandoffTestCard_user.graphql';
import type {useRelayHandoffTestDeferChild_user$key} from './__generated__/useRelayHandoffTestDeferChild_user.graphql';
import type {useRelayHandoffTestDeferParent_user$key} from './__generated__/useRelayHandoffTestDeferParent_user.graphql';
import type {useRelayHandoffTestDeferred_user$key} from './__generated__/useRelayHandoffTestDeferred_user.graphql';
import type {useRelayHandoffTestFieldErrorCatch_user$key} from './__generated__/useRelayHandoffTestFieldErrorCatch_user.graphql';
import type {useRelayHandoffTestFieldErrorThrow_user$key} from './__generated__/useRelayHandoffTestFieldErrorThrow_user.graphql';
import type {useRelayHandoffTestFriends_user$key} from './__generated__/useRelayHandoffTestFriends_user.graphql';
import type {useRelayHandoffTestInterface_node$key} from './__generated__/useRelayHandoffTestInterface_node.graphql';
import type {useRelayHandoffTestModuleArgs_user$key} from './__generated__/useRelayHandoffTestModuleArgs_user.graphql';
import type {useRelayHandoffTestModuleStream_user$key} from './__generated__/useRelayHandoffTestModuleStream_user.graphql';
import type {useRelayHandoffTestModuleStreamName_name$key} from './__generated__/useRelayHandoffTestModuleStreamName_name.graphql';
import type {useRelayHandoffTestModuleTwoArgs_user$key} from './__generated__/useRelayHandoffTestModuleTwoArgs_user.graphql';
import type {useRelayHandoffTestNestedCard_user$key} from './__generated__/useRelayHandoffTestNestedCard_user.graphql';
import type {useRelayHandoffTestProvided_user$key} from './__generated__/useRelayHandoffTestProvided_user.graphql';
import type {useRelayHandoffTestQuery$variables} from './__generated__/useRelayHandoffTestQuery.graphql';
import type {useRelayHandoffTestScaled_user$key} from './__generated__/useRelayHandoffTestScaled_user.graphql';
import type {useRelayHandoffTestStream_user$key} from './__generated__/useRelayHandoffTestStream_user.graphql';
import type {useRelayHandoffTestStreamConnection_user$key} from './__generated__/useRelayHandoffTestStreamConnection_user.graphql';
import type {OperationLoader} from 'relay-runtime';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';
import type {EnvironmentConfig} from 'relay-runtime/store/RelayModernEnvironment';

const {installRelayHandoff} = require('../../../rsc-client_EXPERIMENTAL');
const RelayEnvironmentProvider = require('../../RelayEnvironmentProvider');
const useFragment = require('../../useFragment');
const useLazyLoadQuery = require('../../useLazyLoadQuery');
const usePaginationFragment = require('../../usePaginationFragment');
const {getHandoffOperation, getRelayHandoff} = require('../RelayHandoff');
const serverQuery = require('../serverQuery');
const collectGarbage = require('./RelayHandoffTestCollectGarbage');
const {
  ADA,
  actorsPayload,
  createActorsServer,
  serveOverlappingActors,
} = require('./RelayHandoffTestOverlappingQueries');
const {
  ErrorBoundary,
  flush,
  handoffOptions,
  providerState,
  render,
} = require('./RelayHandoffTestUtils');
const {getActivity} = require('./useRelayHandoffTestActivity');
const React = require('react');
const TestRenderer = require('react-test-renderer');
const {
  __internal: {markReferences},
  Environment: RelayEnvironment,
  Network,
  Observable,
  Record: RelayModernRecord,
  RecordSource,
  RelayFeatureFlags,
  Store,
  createOperationDescriptor,
  graphql,
} = require('relay-runtime');

// Every Environment here reads the fragment references server components hand
// off, as one created by an app that installs the RSC client entry does.
class Environment extends RelayEnvironment {
  constructor(config: EnvironmentConfig) {
    super(config);
    installRelayHandoff(this, handoffOptions);
  }
}

const Query = graphql`
  query useRelayHandoffTestQuery($size: [Int]) @server {
    me {
      name
      ...useRelayHandoffTestCard_user @alias(as: "card")
      ...useRelayHandoffTestDeferred_user
        @alias(as: "deferred")
        @defer(label: "deferred")
      ...useRelayHandoffTestFriends_user @alias(as: "friends")
    }
  }
`;

const CardFragment = graphql`
  fragment useRelayHandoffTestCard_user on User {
    lastName
    profilePicture(size: $size) {
      uri
    }
  }
`;

const DeferredFragment = graphql`
  fragment useRelayHandoffTestDeferred_user on User {
    emailAddresses
  }
`;

const DeferChildQuery = graphql`
  query useRelayHandoffTestDeferChildQuery @server {
    me {
      ...useRelayHandoffTestDeferParent_user @alias(as: "parent")
    }
  }
`;

const DeferParentFragment = graphql`
  fragment useRelayHandoffTestDeferParent_user on User {
    name
    ...useRelayHandoffTestDeferChild_user @defer(label: "child")
  }
`;

const DeferChildFragment = graphql`
  fragment useRelayHandoffTestDeferChild_user on User {
    lastName
  }
`;

const FriendsFragment = graphql`
  fragment useRelayHandoffTestFriends_user on User
  @argumentDefinitions(
    count: {type: "Int", defaultValue: 1}
    cursor: {type: "ID"}
  )
  @refetchable(queryName: "useRelayHandoffTestFriendsPaginationQuery") {
    friends(first: $count, after: $cursor)
      @connection(key: "useRelayHandoffTest_friends") {
      edges {
        node {
          name
        }
      }
    }
  }
`;

const StreamQuery = graphql`
  query useRelayHandoffTestStreamQuery @server {
    me {
      ...useRelayHandoffTestStream_user @alias(as: "list")
    }
  }
`;

const StreamFragment = graphql`
  fragment useRelayHandoffTestStream_user on User {
    friends(first: 10) {
      edges @stream(initial_count: 1, label: "edges") {
        node {
          name
        }
      }
    }
  }
`;

const StreamConnectionQuery = graphql`
  query useRelayHandoffTestStreamConnectionQuery @server {
    me {
      ...useRelayHandoffTestStreamConnection_user @alias(as: "people")
    }
  }
`;

const StreamConnectionFragment = graphql`
  fragment useRelayHandoffTestStreamConnection_user on User
  @argumentDefinitions(
    count: {type: "Int", defaultValue: 3}
    cursor: {type: "ID"}
  )
  @refetchable(
    queryName: "useRelayHandoffTestStreamConnectionPaginationQuery"
  ) {
    friends(first: $count, after: $cursor)
      @connection(key: "useRelayHandoffTestStreamConnection_friends") {
      edges @stream(initial_count: 1, label: "people") {
        node {
          name
        }
      }
    }
  }
`;

const ActorsQuery = graphql`
  query useRelayHandoffTestActorsQuery @server {
    me {
      ...useRelayHandoffTestActors_user @alias(as: "actors")
    }
  }
`;

const ActorsBQuery = graphql`
  query useRelayHandoffTestActorsBQuery @server {
    me {
      ...useRelayHandoffTestActors_user @alias(as: "actors")
    }
  }
`;

const ActorsFragment = graphql`
  fragment useRelayHandoffTestActors_user on User {
    actors @stream(initial_count: 1, label: "actors") {
      name
    }
  }
`;

const ProvidedQuery = graphql`
  query useRelayHandoffTestProvidedQuery @server {
    me {
      ...useRelayHandoffTestProvided_user @alias(as: "provided")
    }
  }
`;

const ProvidedFragment = graphql`
  fragment useRelayHandoffTestProvided_user on User
  @argumentDefinitions(
    includeName: {
      type: "Boolean!"
      provider: "../../__tests__/RelayProvider_returnsTrue.relayprovider"
    }
  ) {
    name @include(if: $includeName)
  }
`;

// A client fragment with an abstract type refinement.
const AbstractQuery = graphql`
  query useRelayHandoffTestAbstractQuery @server {
    me {
      ...useRelayHandoffTestAbstract_user @alias(as: "client")
    }
  }
`;

const AbstractFragment = graphql`
  fragment useRelayHandoffTestAbstract_user on User {
    nameRenderer {
      ... on UserNameRenderable {
        name
      }
    }
  }
`;

// A client fragment on an interface.
const InterfaceQuery = graphql`
  query useRelayHandoffTestInterfaceQuery @server {
    node(id: "4") {
      ...useRelayHandoffTestInterface_node @alias(as: "client")
    }
  }
`;

const InterfaceFragment = graphql`
  fragment useRelayHandoffTestInterface_node on Node {
    ... on User {
      name
    }
  }
`;

const ModuleArgsQuery = graphql`
  query useRelayHandoffTestModuleArgsQuery @server {
    me {
      ...useRelayHandoffTestModuleArgs_user @alias(as: "client")
    }
  }
`;

const ModuleArgsFragment = graphql`
  fragment useRelayHandoffTestModuleArgs_user on User
  @argumentDefinitions(withData: {type: "Boolean!", defaultValue: true}) {
    nameRenderer @match {
      ...useRelayHandoffTestModuleArgsName_name
        @module(name: "PlainUserNameRenderer.react")
        @arguments(withData: $withData)
    }
  }
`;

graphql`
  fragment useRelayHandoffTestModuleArgsName_name on PlainUserNameRenderer
  @argumentDefinitions(withData: {type: "Boolean!"}) {
    plaintext
    data @include(if: $withData) {
      text
    }
  }
`;

const ModuleStreamQuery = graphql`
  query useRelayHandoffTestModuleStreamQuery @server {
    me {
      ...useRelayHandoffTestModuleStream_user @alias(as: "client")
    }
  }
`;

const ModuleStreamFragment = graphql`
  fragment useRelayHandoffTestModuleStream_user on User {
    nameRenderer @match {
      ...useRelayHandoffTestModuleStreamName_name
        @module(name: "PlainUserNameRenderer.react")
    }
  }
`;

const ModuleStreamNameFragment = graphql`
  fragment useRelayHandoffTestModuleStreamName_name on PlainUserNameRenderer {
    user {
      actors @stream(initial_count: 1, label: "actors") {
        name
      }
    }
  }
`;

const ModuleArgsWithoutDataQuery = graphql`
  query useRelayHandoffTestModuleArgsWithoutDataQuery @server {
    me {
      ...useRelayHandoffTestModuleArgs_user
        @arguments(withData: false)
        @alias(as: "client")
    }
  }
`;

const ModuleTwoArgsQuery = graphql`
  query useRelayHandoffTestModuleTwoArgsQuery @server {
    me {
      ...useRelayHandoffTestModuleTwoArgs_user @alias(as: "client")
    }
  }
`;

const ModuleTwoArgsFragment = graphql`
  fragment useRelayHandoffTestModuleTwoArgs_user on User {
    without: nameRenderer
      @match(key: "useRelayHandoffTestModuleTwoArgs_user_without") {
      ...useRelayHandoffTestModuleArgsName_name
        @module(name: "PlainUserNameRenderer.react")
        @arguments(withData: false)
    }
    with: nameRenderer
      @match(key: "useRelayHandoffTestModuleTwoArgs_user_with") {
      ...useRelayHandoffTestModuleArgsName_name
        @module(name: "PlainUserNameRenderer.react")
        @arguments(withData: true)
    }
  }
`;

const ScaledQuery = graphql`
  query useRelayHandoffTestScaledQuery @server {
    me {
      ...useRelayHandoffTestScaled_user @alias(as: "friends")
    }
  }
`;

const ScaledClientQuery = graphql`
  query useRelayHandoffTestScaledClientQuery {
    me {
      ...useRelayHandoffTestScaled_user
    }
  }
`;

const ScaledFragment = graphql`
  fragment useRelayHandoffTestScaled_user on User
  @argumentDefinitions(
    count: {type: "Int", defaultValue: 1}
    cursor: {type: "ID"}
    scale: {type: "[Int]", provider: "./useRelayHandoffTestScale.relayprovider"}
  )
  @refetchable(queryName: "useRelayHandoffTestScaledPaginationQuery") {
    friends(first: $count, after: $cursor)
      @connection(key: "useRelayHandoffTestScaled_friends") {
      edges {
        node {
          name
          profilePicture(size: $scale) {
            uri
          }
        }
      }
    }
  }
`;

const FieldErrorQuery = graphql`
  query useRelayHandoffTestFieldErrorQuery @server {
    me {
      ...useRelayHandoffTestFieldErrorCatch_user @alias(as: "caught")
      ...useRelayHandoffTestFieldErrorThrow_user @alias(as: "thrown")
    }
  }
`;

const FieldErrorCatchFragment = graphql`
  fragment useRelayHandoffTestFieldErrorCatch_user on User {
    lastName @catch
  }
`;

const FieldErrorThrowFragment = graphql`
  fragment useRelayHandoffTestFieldErrorThrow_user on User @throwOnFieldError {
    lastName
  }
`;

// The same field, fetched by the client itself.
const FieldErrorClientQuery = graphql`
  query useRelayHandoffTestFieldErrorClientQuery {
    me {
      lastName @catch
    }
  }
`;

const NestedQuery = graphql`
  query useRelayHandoffTestNestedQuery @server {
    me {
      ...useRelayHandoffTestNestedCard_user @alias(as: "client")
    }
  }
`;

const NestedCardFragment = graphql`
  fragment useRelayHandoffTestNestedCard_user on User {
    name
    nameRenderer @match {
      ...useRelayHandoffTestNestedOuter_name @module(name: "Outer.react")
    }
  }
`;

// A `@module` fragment that selects a `@module` fragment with `@arguments`.
graphql`
  fragment useRelayHandoffTestNestedOuter_name on PlainUserNameRenderer {
    plaintext
    user {
      nameRenderer @match {
        ...useRelayHandoffTestNestedInner_name
          @module(name: "Inner.react")
          @arguments(cond: true)
      }
    }
  }
`;

graphql`
  fragment useRelayHandoffTestNestedInner_name on PlainUserNameRenderer
  @argumentDefinitions(cond: {type: "Boolean", defaultValue: false}) {
    plaintext
    data @include(if: $cond) {
      text
    }
  }
`;

const LastNameQuery = graphql`
  query useRelayHandoffTestLastNameQuery {
    node(id: "4") {
      ... on User {
        lastName
      }
    }
  }
`;

const ME = {
  __typename: 'User',
  friends: {
    edges: [
      {
        cursor: 'cursor:5',
        node: {__typename: 'User', id: '5', name: 'Ada'},
      },
    ],
    pageInfo: {endCursor: 'cursor:5', hasNextPage: true},
  },
  id: '4',
  lastName: 'Zuckerberg',
  name: 'SECRET_SERVER_NAME',
  profilePicture: {uri: '4.jpg'},
};

async function serve(options?: {completeFirst?: boolean}) {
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
  const variables: useRelayHandoffTestQuery$variables = {size: [32]};
  const result = serverQuery(environment, Query, variables);
  sinks[0].next({data: {me: ME}, extensions: {is_final: false}});
  if (options?.completeFirst === true) {
    sinks[0].complete();
  }
  const data = await result;
  const me = data.me;
  if (me == null) {
    throw new Error('Expected me.');
  }
  return {me, sink: sinks[0]};
}

function createClient(
  options?: RelayHandoffOptions,
  isServer: boolean = false,
) {
  const requests: Array<{name: string, variables: {...}}> = [];
  const responses: Array<Sink<GraphQLResponse>> = [];
  const source = new RecordSource();
  const store = new Store(source, {gcReleaseBufferSize: 0});
  const config = {
    network: Network.create((params, variables) => {
      requests.push({name: params.name, variables});
      return Observable.create((sink: Sink<GraphQLResponse>) => {
        responses.push(sink);
      });
    }),
    store,
    isServer,
  };
  let environment;
  if (options == null) {
    environment = new Environment(config);
  } else {
    environment = new RelayEnvironment(config);
    installRelayHandoff(environment, options);
  }
  return {environment, requests, responses, source, store};
}

// A host's part of the handoff: it records each refresh Relay asks for, and
// returns what `hostRendering` returns.
let hostRefreshes = 0;
let hostRendering: () => void | Promise<void> = () => {};
function refreshPage(): void | Promise<void> {
  hostRefreshes++;
  return hostRendering();
}
hook useRefreshPage(): () => void | Promise<void> {
  return refreshPage;
}
const pageHost: RelayHandoffOptions = {useRefresh: useRefreshPage};

component ActorNames(user: useRelayHandoffTestActors_user$key) {
  const value = useFragment(ActorsFragment, user);
  return (value.actors ?? []).map(actor => actor?.name).join(',');
}

component Card(user: useRelayHandoffTestCard_user$key) {
  const data = useFragment(CardFragment, user);
  return `${data.lastName ?? ''} ${data.profilePicture?.uri ?? ''}`;
}

// Reads the client's own copy of the user's last name.
component LastName() {
  const data = useLazyLoadQuery(LastNameQuery, {}, {fetchPolicy: 'store-only'});
  return data.node?.lastName ?? '';
}

component ProvidedName(user: useRelayHandoffTestProvided_user$key) {
  const data = useFragment(ProvidedFragment, user);
  return data.name ?? 'no name';
}

component CaughtLastName(user: useRelayHandoffTestFieldErrorCatch_user$key) {
  const {lastName} = useFragment(FieldErrorCatchFragment, user);
  return lastName.ok
    ? (lastName.value ?? '')
    : `caught ${lastName.errors.length} error(s)`;
}

component ThrownLastName(user: useRelayHandoffTestFieldErrorThrow_user$key) {
  const data = useFragment(FieldErrorThrowFragment, user);
  return data.lastName ?? '';
}

component Deferred(user: useRelayHandoffTestDeferred_user$key) {
  const data = useFragment(DeferredFragment, user);
  return (data.emailAddresses ?? []).join(',');
}

describe('useFragment with a handed-off reference', () => {
  it('reads the handed-off records with no request and no suspension', async () => {
    const {me} = await serve();
    const client = createClient();
    const executeWithSource = jest.spyOn(
      client.environment,
      'executeWithSource',
    );
    const renderer = render(
      client.environment,
      <>
        <Card user={me.card} />
        <Card user={me.card} />
      </>,
    );
    expect(renderer.toJSON()).toEqual(['Zuckerberg 4.jpg', 'Zuckerberg 4.jpg']);
    expect(client.requests).toEqual([]);
    // Published once for both readers.
    expect(executeWithSource).toHaveBeenCalledTimes(1);
    // The fragment's owner carries exactly the variables it reads.
    const owner = client.environment.getStore().getSource().get('4');
    expect(owner).not.toBe(null);
  });

  it('names installRelayHandoff(environment) when an Environment without it reads a handed-off reference', async () => {
    const {me} = await serve();
    const environment = new RelayEnvironment({
      network: Network.create(() => Observable.create(() => {})),
      store: new Store(new RecordSource()),
    });
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(() =>
        TestRenderer.act(() => {
          TestRenderer.create(
            <RelayEnvironmentProvider environment={environment}>
              <Card user={me.card} />
            </RelayEnvironmentProvider>,
          );
        }),
      ).toThrow(
        'Relay: A server component handed off this fragment reference, but ' +
          '`installRelayHandoff(environment)`',
      );
    } finally {
      error.mockRestore();
    }
  });

  it('publishes a new root without updating another reader during render', async () => {
    const {me} = await serve();
    const client = createClient();
    client.environment.commitPayload(
      createOperationDescriptor(LastNameQuery, {}),
      {node: {__typename: 'User', id: '4', lastName: 'Old'}},
    );
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const app = (withCard: boolean) => (
      <RelayEnvironmentProvider environment={client.environment}>
        <LastName />
        {withCard ? (
          <React.Suspense fallback="loading">
            <Card user={me.card} />
          </React.Suspense>
        ) : null}
      </RelayEnvironmentProvider>
    );
    let renderer;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(app(false));
    });
    expect(renderer?.toJSON()).toBe('Old');
    TestRenderer.act(() => {
      renderer?.update(app(true));
    });
    await TestRenderer.act(() => flush());
    expect(renderer?.toJSON()).toEqual(['Zuckerberg', 'Zuckerberg 4.jpg']);
    const updatesDuringRender = consoleError.mock.calls.filter(([message]) =>
      String(message).includes('Cannot update a component'),
    );
    consoleError.mockRestore();
    expect(updatesDuringRender).toEqual([]);
  });

  it.each([
    ['the Store', 'store'],
    ['a record the root reaches', 'record'],
  ])(
    'reads a root when %s was invalidated, with no suspension',
    async (_label, invalidated) => {
      const {me} = await serve();
      const invalidatedClient = () => {
        const client = createClient();
        client.environment.commitUpdate(store => {
          if (invalidated === 'store') {
            store.invalidateStore();
          } else {
            store.create('4', 'User').invalidateRecord();
          }
        });
        return client;
      };
      // React Flight decodes a `next` that has already settled as a chunk
      // whose `then` calls back synchronously.
      const user = {
        ...(me.card as $FlowFixMe),
        __handoff: {
          ...(me.card as $FlowFixMe).__handoff,
          next: {then: (resolve: (chunk: null) => void) => resolve(null)},
        },
      };
      const settled = render(
        invalidatedClient().environment,
        <Card user={user as $FlowFixMe} />,
      );
      expect(settled.toJSON()).toBe('Zuckerberg 4.jpg');
      // A handoff whose next chunk is still on its way.
      const pending = render(
        invalidatedClient().environment,
        <Card user={me.card} />,
      );
      expect(pending.toJSON()).toBe('Zuckerberg 4.jpg');
    },
  );

  it('notifies other readers when the render that published a root never commits', async () => {
    const {me} = await serve();
    const client = createClient();
    client.environment.commitPayload(
      createOperationDescriptor(LastNameQuery, {}),
      {node: {__typename: 'User', id: '4', lastName: 'Old'}},
    );
    const never = new Promise<void>(() => {});
    component Suspends() {
      throw never;
    }
    const app = (withCard: boolean) => (
      <RelayEnvironmentProvider environment={client.environment}>
        <LastName />
        {withCard ? (
          <React.Suspense fallback="loading">
            <Card user={me.card} />
            <Suspends />
          </React.Suspense>
        ) : null}
      </RelayEnvironmentProvider>
    );
    let renderer;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(app(false), {
        createNodeMock: () => null,
        unstable_isConcurrent: true,
      });
    });
    TestRenderer.act(() => {
      renderer?.update(app(true));
    });
    await TestRenderer.act(() => flush());
    TestRenderer.act(() => {
      jest.runAllTimers();
    });
    expect(renderer?.toJSON()).toEqual(['Zuckerberg', 'loading']);
  });

  it('publishes once under StrictMode', async () => {
    const {me} = await serve();
    const client = createClient();
    const executeWithSource = jest.spyOn(
      client.environment,
      'executeWithSource',
    );
    const renderer = render(
      client.environment,
      <React.StrictMode>
        <Card user={me.card} />
      </React.StrictMode>,
    );
    expect(renderer.toJSON()).toBe('Zuckerberg 4.jpg');
    expect(executeWithSource).toHaveBeenCalledTimes(1);
  });

  it('suspends until deferred records arrive', async () => {
    const {me, sink} = await serve();
    const client = createClient();
    const renderer = render(
      client.environment,
      <Deferred user={me.deferred} />,
    );
    expect(renderer.toJSON()).toBe('loading');
    await TestRenderer.act(async () => {
      sink.next({
        data: {emailAddresses: ['zuck@example.com'], id: '4'},
        label: 'useRelayHandoffTestQuery$defer$deferred',
        path: ['me'],
      });
      sink.complete();
      await flush();
    });
    expect(renderer.toJSON()).toBe('zuck@example.com');
  });

  it('renders a @defer child without its own Suspense boundary, in a concurrent root', async () => {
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
    const result = serverQuery(server, DeferChildQuery, {});
    sinks[0].next({
      data: {me: {__typename: 'User', id: '4', name: 'Zuck'}},
      extensions: {is_final: false},
    });
    const parent = (await result).me?.parent;
    if (parent == null) {
      throw new Error('Expected a reference.');
    }
    // The deferred payload arrives before the client renders.
    sinks[0].next({
      data: {__typename: 'User', id: '4', lastName: 'Zuckerberg'},
      label: 'useRelayHandoffTestDeferParent_user$defer$child',
      path: ['me'],
    });
    sinks[0].complete();
    await flush();
    component Child(user: useRelayHandoffTestDeferChild_user$key) {
      return ` ${useFragment(DeferChildFragment, user).lastName ?? ''}`;
    }
    component Parent(user: useRelayHandoffTestDeferParent_user$key) {
      const data = useFragment(DeferParentFragment, user);
      return (
        <>
          {data.name}
          <Child user={data} />
        </>
      );
    }
    const client = createClient();
    let renderer;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(
        <RelayEnvironmentProvider environment={client.environment}>
          <React.Suspense fallback="loading">
            <Parent user={parent} />
          </React.Suspense>
        </RelayEnvironmentProvider>,
        {createNodeMock: () => null, unstable_isConcurrent: true},
      );
    });
    await TestRenderer.act(() => flush());
    expect(renderer?.toJSON()).toEqual(['Zuck', ' Zuckerberg']);
  });

  [true, false].forEach(activityCompatibility => {
    it(`reads a fragment a handed-off fragment spreads after the reader that spread it unmounted (Activity compatibility ${String(activityCompatibility)})`, async () => {
      const flag = RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY;
      RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY = activityCompatibility;
      try {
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
        const result = serverQuery(server, DeferChildQuery, {});
        sinks[0].next({
          data: {me: {__typename: 'User', id: '4', name: 'Zuck'}},
          extensions: {is_final: false},
        });
        const parent = (await result).me?.parent;
        if (parent == null) {
          throw new Error('Expected a reference.');
        }
        sinks[0].next({
          data: {__typename: 'User', id: '4', lastName: 'Zuckerberg'},
          label: 'useRelayHandoffTestDeferParent_user$defer$child',
          path: ['me'],
        });
        sinks[0].complete();
        await flush();
        component Child(user: useRelayHandoffTestDeferChild_user$key) {
          return ` ${useFragment(DeferChildFragment, user).lastName ?? ''}`;
        }
        // The reference to the spread fragment outlives the reader.
        let spread: ?useRelayHandoffTestDeferChild_user$key = null;
        component Parent(user: useRelayHandoffTestDeferParent_user$key) {
          const data = useFragment(DeferParentFragment, user);
          spread = data;
          return data.name;
        }
        const client = createClient();
        const renderer = render(client.environment, <Parent user={parent} />);
        await TestRenderer.act(() => flush());
        expect(renderer.toJSON()).toBe('Zuck');
        TestRenderer.act(() => renderer.unmount());
        await TestRenderer.act(() => flush());
        // The handoff, still held, keeps the root's records.
        expect(client.source.has('4')).toBe(true);
        const kept = spread;
        if (kept == null) {
          throw new Error('Expected the spread reference.');
        }
        const later = render(client.environment, <Child user={kept} />);
        await TestRenderer.act(() => flush());
        expect(later.toJSON()).toBe(' Zuckerberg');
      } finally {
        RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY = flag;
      }
    });
  });

  it('throws a failed server query to the nearest error boundary', async () => {
    const {me, sink} = await serve();
    const client = createClient();
    const renderer = render(
      client.environment,
      <Deferred user={me.deferred} />,
    );
    await TestRenderer.act(async () => {
      sink.error(new Error('stream failed'));
      await flush();
    });
    expect(renderer.toJSON()).toBe('error: stream failed');
  });

  it('throws to the error boundary when the handoff already failed before the first read', async () => {
    const {me} = await serve();
    const ref = me.deferred as $FlowFixMe;
    // React Flight decodes `next` as a chunk whose `then` calls back
    // synchronously once it has settled, here with the server's failure.
    const failed = {
      ...ref,
      __handoff: {
        ...ref.__handoff,
        next: {
          then(_: unknown, onRejected: (error: Error) => void) {
            onRejected(new Error('deferred payload failed'));
          },
        },
      },
    };
    const client = createClient();
    const renderer = render(
      client.environment,
      <Deferred user={failed as $FlowFixMe} />,
    );
    expect(renderer.toJSON()).toBe('error: deferred payload failed');
  });

  it('throws to the error boundary when publishing the handoff throws', async () => {
    const {me} = await serve();
    const client = createClient();
    jest.spyOn(client.store, 'publish').mockImplementation(() => {
      throw new Error('publish failed');
    });
    const renderer = render(client.environment, <Card user={me.card} />);
    expect(renderer.toJSON()).toBe('error: publish failed');
  });

  it('reads a fragment a handed-off fragment spreads in another Environment that has not read the handoff', async () => {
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
    const result = serverQuery(server, DeferChildQuery, {});
    sinks[0].next({
      data: {me: {__typename: 'User', id: '4', name: 'Zuck'}},
      extensions: {is_final: false},
    });
    const parent = (await result).me?.parent;
    if (parent == null) {
      throw new Error('Expected a reference.');
    }
    sinks[0].next({
      data: {__typename: 'User', id: '4', lastName: 'Zuckerberg'},
      label: 'useRelayHandoffTestDeferParent_user$defer$child',
      path: ['me'],
    });
    sinks[0].complete();
    await flush();
    component Child(user: useRelayHandoffTestDeferChild_user$key) {
      return ` ${useFragment(DeferChildFragment, user).lastName ?? ''}`;
    }
    let spread: ?useRelayHandoffTestDeferChild_user$key = null;
    component Parent(user: useRelayHandoffTestDeferParent_user$key) {
      const data = useFragment(DeferParentFragment, user);
      spread = data;
      return data.name;
    }
    const first = createClient();
    const renderer = render(first.environment, <Parent user={parent} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('Zuck');
    const kept = spread;
    if (kept == null) {
      throw new Error('Expected the spread reference.');
    }
    // An Environment that never read the handed-off reference reads the
    // spread one: it executes the root and retains its records itself.
    const other = createClient();
    const later = render(other.environment, <Child user={kept} />);
    await TestRenderer.act(() => flush());
    expect(later.toJSON()).toBe(' Zuckerberg');
    TestRenderer.act(() => later.unmount());
    await TestRenderer.act(() => flush());
    other.store.__gc();
    expect(other.source.has('4')).toBe(true);
  });

  it('does not publish its handoff again over a newer link whose record lacks a field', async () => {
    hostRefreshes = 0;
    hostRendering = () => Promise.resolve();
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient(pageHost);
    const first = render(client.environment, <Card user={me.card} />);
    expect(first.toJSON()).toBe('Zuckerberg 4.jpg');
    await TestRenderer.act(() => flush());
    // A newer write links the picture to a record without the `uri` the
    // fragment reads.
    TestRenderer.act(() => {
      client.environment.commitUpdate(proxies => {
        const picture = proxies.create('picture:newer', 'Image');
        proxies.get('4')?.setLinkedRecord(picture, 'profilePicture', {
          size: [32],
        });
      });
    });
    TestRenderer.act(() => first.unmount());
    const second = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    // The Store can no longer resolve the root: once the host's rendering is
    // done, the reader reads what the Store has.
    expect(hostRefreshes).toBe(1);
    expect(second.toJSON()).toBe('Zuckerberg ');
    const user = client.source.get('4');
    expect(
      user != null
        ? RelayModernRecord.getLinkedRecordID(user, 'profilePicture(size:[32])')
        : null,
    ).toBe('picture:newer');
  });

  // A root a newer link left incomplete, released, then mounted again from
  // the same handoff, as from a cached response, in an Environment with
  // `pageHost`.
  async function remountIncomplete(
    rendering: () => void | Promise<void>,
    isServer: boolean = false,
  ) {
    hostRefreshes = 0;
    hostRendering = rendering;
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient(pageHost, isServer);
    const first = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    TestRenderer.act(() => {
      client.environment.commitUpdate(proxies => {
        const picture = proxies.create('picture:newer', 'Image');
        proxies.get('4')?.setLinkedRecord(picture, 'profilePicture', {
          size: [32],
        });
      });
    });
    // A mounted reader reads what the Store has, as any Relay reader does.
    expect(first.toJSON()).toBe('Zuckerberg ');
    client.store.holdGC();
    TestRenderer.act(() => first.unmount());
    await TestRenderer.act(() => flush());
    const second = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    return {client, me, second};
  }

  function newerPicture(client: {source: RecordSource, ...}): ?string {
    const user = client.source.get('4');
    return user != null
      ? RelayModernRecord.getLinkedRecordID(user, 'profilePicture(size:[32])')
      : null;
  }

  it('asks the host to render again a root a newer link left incomplete, and holds its reader until that rendering replaces it', async () => {
    const {client, me, second} = await remountIncomplete(() => {});
    expect(second.toJSON()).toBe('loading');
    expect(hostRefreshes).toBe(1);
    // No request goes out and the newer link stays.
    expect(client.requests).toEqual([]);
    expect(newerPicture(client)).toBe('picture:newer');
    // Another reader of the root waits for the same rendering.
    const other = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    expect(other.toJSON()).toBe('loading');
    expect(hostRefreshes).toBe(1);
    // The host's new rendering hands off the root again and replaces the
    // reader.
    const fresh = await serve();
    fresh.sink.complete();
    TestRenderer.act(() => {
      second.unmount();
      other.unmount();
    });
    const third = render(client.environment, <Card user={fresh.me.card} />);
    await TestRenderer.act(() => flush());
    expect(third.toJSON()).toBe('Zuckerberg 4.jpg');
    expect(hostRefreshes).toBe(1);
  });

  it("reads what the Store has once the host's rendering is done, without asking again", async () => {
    const {client, second} = await remountIncomplete(() => Promise.resolve());
    expect(second.toJSON()).toBe('Zuckerberg ');
    expect(hostRefreshes).toBe(1);
    expect(client.requests).toEqual([]);
    expect(newerPicture(client)).toBe('picture:newer');
  });

  it("throws the host's error to the reader when its rendering fails", async () => {
    const {second} = await remountIncomplete(() =>
      Promise.reject(new Error('The page failed to render.')),
    );
    expect(second.toJSON()).toBe('error: The page failed to render.');
    expect(hostRefreshes).toBe(1);
  });

  it('does not ask the host for a hidden reader of a root a newer link left incomplete', async () => {
    hostRefreshes = 0;
    hostRendering = () => {};
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient(pageHost);
    const Activity = getActivity();
    component Host(mode: 'hidden' | 'visible') {
      return (
        <Activity mode={mode}>
          <Card user={me.card} />
        </Activity>
      );
    }
    const wrap = (mode: 'hidden' | 'visible') => (
      <RelayEnvironmentProvider environment={client.environment}>
        <ErrorBoundary>
          <React.Suspense fallback="loading">
            <Host mode={mode} />
          </React.Suspense>
        </ErrorBoundary>
      </RelayEnvironmentProvider>
    );
    const renderer = render(client.environment, <Host mode="visible" />);
    await TestRenderer.act(() => flush());
    await TestRenderer.act(async () => {
      renderer.update(wrap('hidden'));
      await flush();
    });
    TestRenderer.act(() => {
      client.environment.commitUpdate(proxies => {
        const picture = proxies.create('picture:newer', 'Image');
        proxies.get('4')?.setLinkedRecord(picture, 'profilePicture', {
          size: [32],
        });
      });
    });
    await TestRenderer.act(async () => {
      renderer.update(wrap('visible'));
      await flush();
    });
    // A hidden reader stays mounted: shown again, it reads what the Store
    // has, as a visible reader does.
    expect(renderer.toJSON()).toBe('Zuckerberg ');
    expect(hostRefreshes).toBe(0);
  });

  it('does not ask the host while rendering on the server', async () => {
    const {second} = await remountIncomplete(() => {}, true);
    expect(second.toJSON()).toBe('Zuckerberg ');
    expect(hostRefreshes).toBe(0);
  });

  it('does not check a root for collected records while rendering on the server', async () => {
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient(pageHost, true);
    const first = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    client.store.holdGC();
    TestRenderer.act(() => first.unmount());
    await TestRenderer.act(() => flush());
    const has = jest.spyOn(client.source, 'has');
    const second = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    expect(second.toJSON()).toBe('Zuckerberg 4.jpg');
    expect(has).not.toHaveBeenCalled();
  });

  it('does not publish its handoff again for a type record no write created', async () => {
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
    const result = serverQuery(server, AbstractQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __isUserNameRenderable: 'PlainUserNameRenderer',
            __typename: 'PlainUserNameRenderer',
            name: 'Zuck',
          },
        },
      },
    });
    sinks[0].complete();
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    component RendererName(user: useRelayHandoffTestAbstract_user$key) {
      const data = useFragment(AbstractFragment, user);
      return data.nameRenderer?.name ?? 'none';
    }
    const client = createClient();
    const first = render(client.environment, <RendererName user={user} />);
    await TestRenderer.act(() => flush());
    expect(first.toJSON()).toBe('Zuck');
    // A newer write links a renderer of another type, whose type record no
    // write created.
    TestRenderer.act(() => {
      client.environment.commitUpdate(proxies => {
        const renderer = proxies.create(
          'renderer:newer',
          'MarkdownUserNameRenderer',
        );
        renderer.setValue('Mark', 'name');
        proxies.get('4')?.setLinkedRecord(renderer, 'nameRenderer');
      });
    });
    TestRenderer.act(() => first.unmount());
    render(client.environment, <RendererName user={user} />);
    await TestRenderer.act(() => flush());
    const record = client.source.get('4');
    expect(
      record != null
        ? RelayModernRecord.getLinkedRecordID(record, 'nameRenderer')
        : null,
    ).toBe('renderer:newer');
  });

  it('reads a handed-off fragment on an interface with no request and no suspension', async () => {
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
    const result = serverQuery(server, InterfaceQuery, {});
    sinks[0].next({
      data: {
        node: {__isNode: 'User', __typename: 'User', id: '4', name: 'Zuck'},
      },
    });
    sinks[0].complete();
    const node = (await result).node?.client;
    if (node == null) {
      throw new Error('Expected a reference.');
    }
    component NodeName(node: useRelayHandoffTestInterface_node$key) {
      const data = useFragment(InterfaceFragment, node);
      return data.name ?? 'none';
    }
    const client = createClient();
    const renderer = render(client.environment, <NodeName node={node} />);
    expect(renderer.toJSON()).toBe('Zuck');
    expect(client.requests).toEqual([]);
  });

  it('keeps a newer link when garbage collection removed the record it replaced', async () => {
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient();
    const tree = (
      <RelayEnvironmentProvider environment={client.environment}>
        <ErrorBoundary>
          <React.Suspense fallback="loading">
            <Card user={me.card} />
          </React.Suspense>
        </ErrorBoundary>
      </RelayEnvironmentProvider>
    );
    const renderer = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('Zuckerberg 4.jpg');
    // A newer write links the picture to another record, and garbage
    // collection removes the record it replaced.
    TestRenderer.act(() => {
      client.environment.commitUpdate(proxies => {
        const picture = proxies.create('picture:newer', 'Image');
        picture.setValue('newer.jpg', 'uri');
        proxies.get('4')?.setLinkedRecord(picture, 'profilePicture', {
          size: [32],
        });
      });
    });
    client.store.__gc();
    expect(client.source.has('client:4:profilePicture(size:[32])')).toBe(false);
    // A render does not execute the root again: the newer link stays.
    const executeWithSource = jest.spyOn(
      client.environment,
      'executeWithSource',
    );
    await TestRenderer.act(async () => {
      renderer.update(tree);
      await flush();
    });
    expect(renderer.toJSON()).toBe('Zuckerberg newer.jpg');
    expect(executeWithSource).not.toHaveBeenCalled();
  });

  it('does not check a retained root for collected records when its reader renders again', async () => {
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient();
    const tree = (
      <RelayEnvironmentProvider environment={client.environment}>
        <ErrorBoundary>
          <React.Suspense fallback="loading">
            <Card user={me.card} />
          </React.Suspense>
        </ErrorBoundary>
      </RelayEnvironmentProvider>
    );
    const renderer = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('Zuckerberg 4.jpg');
    const has = jest.spyOn(client.source, 'has');
    await TestRenderer.act(async () => {
      renderer.update(tree);
      await flush();
    });
    expect(renderer.toJSON()).toBe('Zuckerberg 4.jpg');
    expect(has).not.toHaveBeenCalled();
  });

  it('keeps a newer value written while no reader of the root was mounted', async () => {
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient();
    const first = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    // Another query keeps the user, but not its picture, and writes a newer
    // last name.
    const lastName = createOperationDescriptor(LastNameQuery, {});
    const retained = client.environment.retain(lastName);
    client.environment.commitPayload(lastName, {
      node: {__typename: 'User', id: '4', lastName: 'Z.'},
    });
    TestRenderer.act(() => first.unmount());
    await TestRenderer.act(() => flush());
    client.store.__gc();
    // The handoff, still held, keeps the root's records.
    expect(client.source.has('client:4:profilePicture(size:[32])')).toBe(true);
    const executeWithSource = jest.spyOn(
      client.environment,
      'executeWithSource',
    );
    const second = render(client.environment, <Card user={me.card} />);
    await TestRenderer.act(() => flush());
    expect(second.toJSON()).toBe('Z. 4.jpg');
    expect(executeWithSource).not.toHaveBeenCalled();
    retained.dispose();
  });

  it("normalizes a handoff with the client Environment's getDataID", async () => {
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
    const result = serverQuery(server, ActorsQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          actors: [
            {__typename: 'User', id: 'a1', name: 'Ada'},
            {__typename: 'User', id: 'a2', name: 'Grace'},
          ],
          id: '4',
        },
      },
    });
    sinks[0].complete();
    const actors = (await result).me?.actors;
    if (actors == null) {
      throw new Error('Expected an actors reference.');
    }
    // The client names records by type and ID.
    const source = new RecordSource();
    const store = new Store(source, {gcReleaseBufferSize: 0});
    const client = new Environment({
      getDataID: (fieldValue, typeName) =>
        `${typeName}:${String(fieldValue.id)}`,
      network: Network.create(() => Observable.create(() => {})),
      store,
    });
    const renderer = render(client, <ActorNames user={actors} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('Ada,Grace');
    // The root's execution names its records as the page's Store does.
    expect(source.has('User:a2')).toBe(true);
    expect(source.has('a2')).toBe(false);
  });

  it('releases a root once its handoff is garbage-collected, after any number of renders', async () => {
    const picture = 'client:4:profilePicture(size:[32])';
    const client = createClient();
    // React creates Errors the first time it creates and renders an element,
    // and their stacks would keep the handoff below reachable: do both once
    // before.
    TestRenderer.act(() => TestRenderer.create(<React.Fragment />).unmount());
    // Holds the handoff, as a cached response does.
    let held: ?useRelayHandoffTestCard_user$key = null;
    await (async () => {
      const {me, sink} = await serve();
      sink.complete();
      await TestRenderer.act(() => flush());
      held = me.card;
      const renderer = render(client.environment, <Card user={me.card} />);
      await TestRenderer.act(() => flush());
      for (let ii = 0; ii < 3; ii++) {
        TestRenderer.act(() => {
          renderer.update(
            <RelayEnvironmentProvider environment={client.environment}>
              <ErrorBoundary>
                <React.Suspense fallback="loading">
                  <Card user={me.card} />
                </React.Suspense>
              </ErrorBoundary>
            </RelayEnvironmentProvider>,
          );
        });
      }
      TestRenderer.act(() => renderer.unmount());
      await TestRenderer.act(() => flush());
    })();
    await collectGarbage();
    client.store.__gc();
    expect(client.source.has(picture)).toBe(true);
    // Rendered again from the held handoff: its data is there. (In a scope of
    // its own: a test renderer keeps the props it last rendered.)
    await (async () => {
      if (held == null) {
        throw new Error('Expected the held reference.');
      }
      const again = render(client.environment, <Card user={held} />);
      await TestRenderer.act(() => flush());
      expect(again.toJSON()).toBe('Zuckerberg 4.jpg');
      TestRenderer.act(() => again.unmount());
      await TestRenderer.act(() => flush());
    })();
    held = null;
    let collected = false;
    for (let ii = 0; ii < 20 && !collected; ii++) {
      await collectGarbage();
      client.store.__gc();
      collected = !client.source.has(picture);
    }
    expect(collected).toBe(true);
  });

  it('keeps the roots of a hidden reader, with newer client data, across GC', async () => {
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient();
    const Activity = getActivity();
    component Host(mode: 'hidden' | 'visible') {
      return (
        <Activity mode={mode}>
          <Card user={me.card} />
        </Activity>
      );
    }
    const wrap = (mode: 'hidden' | 'visible') => (
      <RelayEnvironmentProvider environment={client.environment}>
        <ErrorBoundary>
          <React.Suspense fallback="loading">
            <Host mode={mode} />
          </React.Suspense>
        </ErrorBoundary>
      </RelayEnvironmentProvider>
    );
    const renderer = render(client.environment, <Host mode="visible" />);
    await TestRenderer.act(() => flush());
    client.environment.commitPayload(
      createOperationDescriptor(LastNameQuery, {}),
      {node: {__typename: 'User', id: '4', lastName: 'Newer'}},
    );
    await TestRenderer.act(async () => {
      renderer.update(wrap('hidden'));
      await flush();
    });
    // Nothing else retains the card's records.
    client.store.__gc();
    expect(client.source.has('client:4:profilePicture(size:[32])')).toBe(true);
    await TestRenderer.act(async () => {
      renderer.update(wrap('visible'));
      await flush();
    });
    expect(renderer.toJSON()).toBe('Newer 4.jpg');
  });

  it('fails a reader whose handoff completed without its data', async () => {
    const {me, sink} = await serve();
    const client = createClient();
    const executeWithSource = jest.spyOn(
      client.environment,
      'executeWithSource',
    );
    const renderer = render(
      client.environment,
      <Deferred user={me.deferred} />,
    );
    expect(renderer.toJSON()).toBe('loading');
    // The deferred payload never arrives.
    await TestRenderer.act(async () => {
      sink.complete();
      await flush();
    });
    expect(renderer.toJSON()).toBe(
      'error: Relay: The server query completed without the data of `useRelayHandoffTestDeferred_user$normalization`.',
    );
    expect(executeWithSource.mock.calls.length).toBeLessThan(3);
  });

  it('fails a reader when the request completed without its data before it was read', async () => {
    const {me} = await serve({completeFirst: true});
    const renderer = render(
      createClient().environment,
      <Deferred user={me.deferred} />,
    );
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe(
      'error: Relay: The server query completed without the data of `useRelayHandoffTestDeferred_user$normalization`.',
    );
  });

  it('keeps a record a list repeats when the server appends it again', async () => {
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
    const result = serverQuery(server, ActorsQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          actors: [{__typename: 'User', id: 'a1', name: 'Ada'}],
          id: '4',
        },
      },
      extensions: {is_final: false},
    });
    const actors = (await result).me?.actors;
    if (actors == null) {
      throw new Error('Expected an actors reference.');
    }
    const client = createClient();
    component Actors(user: useRelayHandoffTestActors_user$key) {
      const value = useFragment(ActorsFragment, user);
      return (value.actors ?? []).map(actor => actor?.name).join(',');
    }
    const renderer = render(client.environment, <Actors user={actors} />);
    expect(renderer.toJSON()).toBe('Ada');
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: {__typename: 'User', id: 'a1', name: 'Ada'},
        label: 'useRelayHandoffTestActors_user$stream$actors',
        path: ['me', 'actors', 1],
      });
      await flush();
    });
    expect(renderer.toJSON()).toBe('Ada,Ada');
  });

  it('appends a streamed item once when two queries hand off the same list', async () => {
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
    const resultA = serverQuery(server, ActorsQuery, {});
    const resultB = serverQuery(server, ActorsBQuery, {});
    const initial: GraphQLResponse = {
      data: {
        me: {
          __typename: 'User',
          actors: [{__typename: 'User', id: 'a1', name: 'Ada'}],
          id: '4',
        },
      },
      extensions: {is_final: false},
    };
    sinks[0].next(initial);
    sinks[1].next(initial);
    const a = (await resultA).me?.actors;
    const b = (await resultB).me?.actors;
    if (a == null || b == null) {
      throw new Error('Expected actors references.');
    }
    const client = createClient();
    component Actors(user: useRelayHandoffTestActors_user$key) {
      const value = useFragment(ActorsFragment, user);
      return (value.actors ?? []).map(actor => actor?.name).join(',');
    }
    const renderer = render(
      client.environment,
      <>
        <Actors user={a} />
        <Actors user={b} />
      </>,
    );
    expect(renderer.toJSON()).toEqual(['Ada', 'Ada']);
    const item = {
      data: {__typename: 'User', id: 'a2', name: 'Grace'},
      label: 'useRelayHandoffTestActors_user$stream$actors',
      path: ['me', 'actors', 1],
    };
    await TestRenderer.act(async () => {
      sinks[0].next(item);
      sinks[1].next(item);
      await flush();
    });
    expect(renderer.toJSON()).toEqual(['Ada,Grace', 'Ada,Grace']);
  });

  it('skips a streamed item once the client changed its list, as Relay does', async () => {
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
    const resultA = serverQuery(server, ActorsQuery, {});
    const resultB = serverQuery(server, ActorsBQuery, {});
    const initial: GraphQLResponse = {
      data: {
        me: {
          __typename: 'User',
          actors: [{__typename: 'User', id: 'a1', name: 'Ada'}],
          id: '4',
        },
      },
      extensions: {is_final: false},
    };
    sinks[0].next(initial);
    sinks[1].next(initial);
    const a = (await resultA).me?.actors;
    const b = (await resultB).me?.actors;
    if (a == null || b == null) {
      throw new Error('Expected actors references.');
    }
    const client = createClient();
    component Actors(user: useRelayHandoffTestActors_user$key) {
      const value = useFragment(ActorsFragment, user);
      return (value.actors ?? []).map(actor => actor?.name).join(',');
    }
    const renderer = render(
      client.environment,
      <>
        <Actors user={a} />
        <Actors user={b} />
      </>,
    );
    const item = (id: string, name: string, index: number) => ({
      data: {__typename: 'User', id, name},
      label: 'useRelayHandoffTestActors_user$stream$actors',
      path: ['me', 'actors', index],
    });
    // Both roots hand off the appended item; the second write is B's.
    await TestRenderer.act(async () => {
      sinks[0].next(item('a2', 'Grace', 1));
      await flush();
    });
    expect(renderer.toJSON()).toEqual(['Ada,Grace', 'Ada,Grace']);
    // The client puts an item of its own first.
    TestRenderer.act(() => {
      client.environment.commitUpdate(store => {
        const user = store.get('4');
        const local = store.create('local', 'User');
        local.setValue('Local', 'name');
        user?.setLinkedRecords(
          [local, ...(user.getLinkedRecords('actors') ?? [])],
          'actors',
        );
      });
    });
    expect(renderer.toJSON()).toEqual(['Local,Ada,Grace', 'Local,Ada,Grace']);
    // The client's list no longer continues the stream's, so Relay's executor
    // skips A's next item, as for any stream.
    await TestRenderer.act(async () => {
      sinks[0].next(item('a3', 'Linus', 2));
      await flush();
    });
    expect(renderer.toJSON()).toEqual(['Local,Ada,Grace', 'Local,Ada,Grace']);
  });

  it('appends streamed items once when another request handed off the whole list first', async () => {
    const createServer = (sinks: Array<Sink<GraphQLResponse>>) =>
      new Environment({
        isServer: true,
        network: Network.create(() =>
          Observable.create((sink: Sink<GraphQLResponse>) => {
            sinks.push(sink);
          }),
        ),
        store: new Store(new RecordSource()),
      });
    const ada = {__typename: 'User', id: 'a1', name: 'Ada'};
    const grace = {__typename: 'User', id: 'a2', name: 'Grace'};
    const linus = {__typename: 'User', id: 'a3', name: 'Linus'};
    // One request's list streams; a later request (e.g. after a client
    // navigation) hands off the whole list before that stream ends.
    const sinksA: Array<Sink<GraphQLResponse>> = [];
    const resultA = serverQuery(createServer(sinksA), ActorsQuery, {});
    sinksA[0].next({
      data: {me: {__typename: 'User', actors: [ada], id: '4'}},
      extensions: {is_final: false},
    });
    const sinksB: Array<Sink<GraphQLResponse>> = [];
    const resultB = serverQuery(createServer(sinksB), ActorsQuery, {});
    sinksB[0].next({
      data: {me: {__typename: 'User', actors: [ada, grace, linus], id: '4'}},
    });
    sinksB[0].complete();
    const a = (await resultA).me?.actors;
    const b = (await resultB).me?.actors;
    if (a == null || b == null) {
      throw new Error('Expected actors references.');
    }
    const client = createClient();
    component Actors(user: useRelayHandoffTestActors_user$key) {
      const value = useFragment(ActorsFragment, user);
      return (value.actors ?? []).map(actor => actor?.name).join(',');
    }
    const renderer = render(
      client.environment,
      <>
        <Actors user={a} />
        <Actors user={b} />
      </>,
    );
    expect(renderer.toJSON()).toEqual(['Ada,Grace,Linus', 'Ada,Grace,Linus']);
    await TestRenderer.act(async () => {
      sinksA[0].next({
        data: grace,
        label: 'useRelayHandoffTestActors_user$stream$actors',
        path: ['me', 'actors', 1],
      });
      sinksA[0].next({
        data: linus,
        label: 'useRelayHandoffTestActors_user$stream$actors',
        path: ['me', 'actors', 2],
      });
      await flush();
    });
    expect(renderer.toJSON()).toEqual(['Ada,Grace,Linus', 'Ada,Grace,Linus']);
  });

  it('keeps the list another request handed off last when an older stream continues, as Relay does', async () => {
    const createServer = (sinks: Array<Sink<GraphQLResponse>>) =>
      new Environment({
        isServer: true,
        network: Network.create(() =>
          Observable.create((sink: Sink<GraphQLResponse>) => {
            sinks.push(sink);
          }),
        ),
        store: new Store(new RecordSource()),
      });
    const ada = {__typename: 'User', id: 'a1', name: 'Ada'};
    const grace = {__typename: 'User', id: 'a2', name: 'Grace'};
    const linus = {__typename: 'User', id: 'a3', name: 'Linus'};
    const handOff = async (
      sinks: Array<Sink<GraphQLResponse>>,
      actors: ?ReadonlyArray<{...}>,
      final: boolean,
    ) => {
      const result = serverQuery(createServer(sinks), ActorsQuery, {});
      sinks[0].next({
        data: {me: {__typename: 'User', actors, id: '4'}},
        extensions: {is_final: final},
      });
      if (final) {
        sinks[0].complete();
      }
      const reference = (await result).me?.actors;
      if (reference == null) {
        throw new Error('Expected an actors reference.');
      }
      return reference;
    };
    // A first request's list streams; a second request hands off the whole
    // list, then a third hands it off as null, before that stream ends.
    const sinksA: Array<Sink<GraphQLResponse>> = [];
    const a = await handOff(sinksA, [ada], false);
    const b = await handOff([], [ada, grace, linus], true);
    const c = await handOff([], null, true);
    const client = createClient();
    component Actors(user: useRelayHandoffTestActors_user$key) {
      const value = useFragment(ActorsFragment, user);
      return (value.actors ?? []).map(actor => actor?.name).join(',');
    }
    const renderer = render(
      client.environment,
      <>
        <Actors user={a} />
        <Actors user={b} />
        <Actors user={c} />
      </>,
    );
    await TestRenderer.act(async () => {
      sinksA[0].next({
        data: grace,
        label: 'useRelayHandoffTestActors_user$stream$actors',
        path: ['me', 'actors', 1],
      });
      sinksA[0].next({
        data: linus,
        label: 'useRelayHandoffTestActors_user$stream$actors',
        path: ['me', 'actors', 2],
      });
      await flush();
    });
    // C wrote the list last (as null), so A's executor skips its items.
    expect(renderer.toJSON()).toBe(null);
    const user = client.environment.getStore().getSource().get('4');
    expect(user != null ? RelayModernRecord.getValue(user, 'actors') : 0).toBe(
      null,
    );
  });

  it("keeps a client write to a root's field when the root's deferred payload arrives", async () => {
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
    const result = serverQuery(server, DeferChildQuery, {});
    sinks[0].next({
      data: {me: {__typename: 'User', id: '4', name: 'Zuck'}},
      extensions: {is_final: false},
    });
    const parent = (await result).me?.parent;
    if (parent == null) {
      throw new Error('Expected a reference.');
    }
    const client = createClient();
    component Name(user: useRelayHandoffTestDeferParent_user$key) {
      return useFragment(DeferParentFragment, user).name ?? '';
    }
    const renderer = render(client.environment, <Name user={parent} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('Zuck');
    // The client writes the root's name (as a mutation's response would)
    // while the root's deferred fragment is still on its way.
    TestRenderer.act(() => {
      client.environment.commitUpdate(store => {
        store.get('4')?.setValue('Zuck (edited)', 'name');
      });
    });
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: {__typename: 'User', id: '4', lastName: 'Zuckerberg'},
        label: 'useRelayHandoffTestDeferParent_user$defer$child',
        path: ['me'],
      });
      sinks[0].complete();
      await flush();
    });
    // The deferred payload writes only its own field.
    const user = client.source.get('4');
    expect(
      user != null ? RelayModernRecord.getValue(user, 'lastName') : null,
    ).toBe('Zuckerberg');
    expect(renderer.toJSON()).toBe('Zuck (edited)');
  });

  it('normalizes only the item of each streamed payload, in client work linear in the list', async () => {
    component List(user: useRelayHandoffTestStream_user$key) {
      const value = useFragment(StreamFragment, user);
      return (value.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const stream = async (count: number) => {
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
      const node = (index: number) => ({
        __typename: 'User',
        id: `f${index}`,
        name: `f${index}`,
      });
      sinks[0].next({
        data: {
          me: {
            __typename: 'User',
            friends: {edges: [{node: node(0)}]},
            id: '4',
          },
        },
        extensions: {is_final: false},
      });
      const list = (await result).me?.list;
      if (list == null) {
        throw new Error('Expected a list reference.');
      }
      const client = createClient();
      // The records each publish to the client's Store writes.
      const published: Array<number> = [];
      const publish = client.store.publish.bind(client.store);
      jest
        .spyOn(client.store, 'publish')
        .mockImplementation((source, invalidated) => {
          published.push(source.size());
          publish(source, invalidated);
        });
      const renderer = render(client.environment, <List user={list} />);
      await TestRenderer.act(async () => {
        for (let ii = 1; ii < count; ii++) {
          sinks[0].next({
            data: {node: node(ii)},
            label: 'useRelayHandoffTestStream_user$stream$edges',
            path: ['me', 'friends', 'edges', ii],
          });
        }
        sinks[0].complete();
        for (let ii = 0; ii < count; ii++) {
          await flush();
        }
      });
      expect(String(renderer.toJSON()).split(',')).toHaveLength(count);
      return {
        largest: Math.max(...published.slice(1)),
        total: published.reduce((sum, size) => sum + size, 0),
      };
    };
    const small = await stream(50);
    const large = await stream(100);
    // Each streamed payload publishes its own edge and node, not the root.
    expect(large.largest).toBeLessThan(5);
    expect(large.total / small.total).toBeLessThan(2.2);
  });

  it('keeps a connection list the client changed when more items stream, as Relay does', async () => {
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
    const data = await result;
    const list = data.me?.list;
    if (list == null) {
      throw new Error('Expected a list reference.');
    }
    const client = createClient();
    component List(user: useRelayHandoffTestStream_user$key) {
      const value = useFragment(StreamFragment, user);
      return (value.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const renderer = render(client.environment, <List user={list} />);
    expect(renderer.toJSON()).toBe('f0');
    // The client puts an item of its own first.
    TestRenderer.act(() => {
      client.environment.commitUpdate(store => {
        const friends = store.get('4')?.getLinkedRecord('friends(first:10)');
        const node = store.create('local', 'User');
        node.setValue('Local', 'name');
        const edge = store.create('client:local:edge', 'FriendsEdge');
        edge.setLinkedRecord(node, 'node');
        friends?.setLinkedRecords(
          [edge, ...(friends.getLinkedRecords('edges') ?? [])],
          'edges',
        );
      });
    });
    expect(renderer.toJSON()).toBe('Local,f0');
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: {node: {__typename: 'User', id: 'f1', name: 'f1'}},
        label: 'useRelayHandoffTestStream_user$stream$edges',
        path: ['me', 'friends', 'edges', 1],
      });
      await flush();
    });
    // The client's list no longer continues the stream's, so Relay's executor
    // skips the item, as for any stream.
    expect(renderer.toJSON()).toBe('Local,f0');
  });

  it('ends a stream whose chunk fails to apply, and releases its root', async () => {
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
    const served = (await result).me?.list;
    const handoff = getRelayHandoff(served);
    if (served == null || handoff == null) {
      throw new Error('Expected a list reference.');
    }
    // A payload the client cannot normalize: the list's record is a string.
    let deliver: () => void = () => {};
    const list = {
      ...served,
      __handoff: {
        ...handoff,
        next: new Promise(resolve => {
          deliver = () =>
            resolve({
              next: new Promise(() => {}),
              payload: {data: {__typename: 'User', friends: 'none'}},
            });
        }),
      },
    };
    const client = createClient();
    component List(user: useRelayHandoffTestStream_user$key) {
      const value = useFragment(StreamFragment, user);
      return (value.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const renderer = render(client.environment, <List user={list} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('f0');
    // The stream keeps the root retained after its reader unmounts.
    TestRenderer.act(() => renderer.unmount());
    await TestRenderer.act(() => flush());
    await TestRenderer.act(async () => {
      deliver();
      await flush();
    });
    // The failed execution ended, so nothing retains the root any more.
    client.store.__gc();
    expect(client.source.has('client:4:friends(first:10)')).toBe(false);
  });

  it('keeps a root while its handoff still streams after its reader unmounts', async () => {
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
    if (list == null) {
      throw new Error('Expected a list reference.');
    }
    const client = createClient();
    component List(user: useRelayHandoffTestStream_user$key) {
      const value = useFragment(StreamFragment, user);
      return (value.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const first = render(client.environment, <List user={list} />);
    await TestRenderer.act(() => flush());
    expect(first.toJSON()).toBe('f0');
    TestRenderer.act(() => first.unmount());
    await TestRenderer.act(() => flush());
    // No reader retains the root while its handoff still streams.
    client.store.__gc();
    expect(client.source.has('client:4:friends(first:10)')).toBe(true);
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: {node: {__typename: 'User', id: 'f1', name: 'f1'}},
        label: 'useRelayHandoffTestStream_user$stream$edges',
        path: ['me', 'friends', 'edges', 1],
      });
      await flush();
    });
    const second = render(client.environment, <List user={list} />);
    await TestRenderer.act(() => flush());
    expect(second.toJSON()).toBe('f0,f1');
    expect(client.requests).toEqual([]);
  });

  it('keeps a root after its readers unmount and its stream ends', async () => {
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
    if (list == null) {
      throw new Error('Expected a list reference.');
    }
    const client = createClient();
    component List(user: useRelayHandoffTestStream_user$key) {
      const value = useFragment(StreamFragment, user);
      return (value.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const friends = 'client:4:friends(first:10)';
    const first = render(client.environment, <List user={list} />);
    const second = render(client.environment, <List user={list} />);
    await TestRenderer.act(() => flush());
    TestRenderer.act(() => first.unmount());
    await TestRenderer.act(() => flush());
    client.store.__gc();
    expect(client.source.has(friends)).toBe(true);
    TestRenderer.act(() => second.unmount());
    await TestRenderer.act(() => flush());
    // Its handoff still streams.
    client.store.__gc();
    expect(client.source.has(friends)).toBe(true);
    await TestRenderer.act(async () => {
      sinks[0].complete();
      await flush();
    });
    // The handoff, still held, keeps it.
    client.store.__gc();
    expect(client.source.has(friends)).toBe(true);
  });

  it('keeps a root a reader acquires again before its stream ends', async () => {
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
    if (list == null) {
      throw new Error('Expected a list reference.');
    }
    const client = createClient();
    component List(user: useRelayHandoffTestStream_user$key) {
      const value = useFragment(StreamFragment, user);
      return (value.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const friends = 'client:4:friends(first:10)';
    const first = render(client.environment, <List user={list} />);
    await TestRenderer.act(() => flush());
    TestRenderer.act(() => first.unmount());
    await TestRenderer.act(() => flush());
    const second = render(client.environment, <List user={list} />);
    await TestRenderer.act(() => flush());
    await TestRenderer.act(async () => {
      sinks[0].complete();
      await flush();
    });
    client.store.__gc();
    expect(client.source.has(friends)).toBe(true);
    expect(second.toJSON()).toBe('f0');
  });

  it('paginates a handed-off connection whose edges streamed', async () => {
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
    const person = (index: number) => ({
      cursor: `cursor:${index}`,
      node: {__typename: 'User', id: `p${index}`, name: `P${index}`},
    });
    const result = serverQuery(server, StreamConnectionQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          friends: {
            edges: [person(1)],
            pageInfo: {endCursor: 'cursor:3', hasNextPage: true},
          },
          id: '4',
        },
      },
      extensions: {is_final: false},
    });
    const people = (await result).me?.people;
    if (people == null) {
      throw new Error('Expected a reference.');
    }
    const label = 'useRelayHandoffTestStreamConnection_user$stream$people';
    [2, 3].forEach(index => {
      sinks[0].next({
        data: person(index),
        label,
        path: ['me', 'friends', 'edges', index - 1],
      });
    });
    sinks[0].complete();
    const client = createClient();
    let loadNext = null;
    component People(user: useRelayHandoffTestStreamConnection_user$key) {
      const value = usePaginationFragment(StreamConnectionFragment, user);
      loadNext = value.loadNext;
      return (value.data.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const renderer = render(client.environment, <People user={people} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('P1,P2,P3');
    TestRenderer.act(() => {
      loadNext?.(2);
    });
    await TestRenderer.act(async () => {
      client.responses[0].next({
        data: {
          node: {
            __typename: 'User',
            friends: {
              edges: [person(4), person(5)],
              pageInfo: {endCursor: 'cursor:5', hasNextPage: false},
            },
            id: '4',
          },
        },
      });
      client.responses[0].complete();
      await flush();
    });
    expect(renderer.toJSON()).toBe('P1,P2,P3,P4,P5');
    // Another page's handoff, published during render (e.g. after a
    // navigation), into the same Store.
    const other = await serve();
    other.sink.complete();
    await TestRenderer.act(() => flush());
    TestRenderer.act(() => {
      renderer.update(
        <RelayEnvironmentProvider environment={client.environment}>
          <ErrorBoundary>
            <React.Suspense fallback="loading">
              <People user={people} />
              <Card user={other.me.card} />
            </React.Suspense>
          </ErrorBoundary>
        </RelayEnvironmentProvider>,
      );
    });
    expect(renderer.toJSON()).toEqual(['P1,P2,P3,P4,P5', 'Zuckerberg 4.jpg']);
  });

  it('loads no more of a handed-off connection while its handoff still streams', async () => {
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
    const person = (index: number) => ({
      cursor: `cursor:${index}`,
      node: {__typename: 'User', id: `p${index}`, name: `P${index}`},
    });
    const result = serverQuery(server, StreamConnectionQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          friends: {
            edges: [person(1)],
            // The page's info, with its last edge's cursor.
            pageInfo: {endCursor: 'cursor:2', hasNextPage: true},
          },
          id: '4',
        },
      },
      extensions: {is_final: false},
    });
    const people = (await result).me?.people;
    if (people == null) {
      throw new Error('Expected a reference.');
    }
    const client = createClient();
    let loadNext = null;
    component People(user: useRelayHandoffTestStreamConnection_user$key) {
      const value = usePaginationFragment(StreamConnectionFragment, user);
      loadNext = value.loadNext;
      return (value.data.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const renderer = render(client.environment, <People user={people} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('P1');
    // The handoff's root owns the reference and is active while it streams,
    // so loading more does nothing, as while a query's own payloads arrive.
    TestRenderer.act(() => {
      loadNext?.(2);
    });
    expect(client.requests).toEqual([]);
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: person(2),
        label: 'useRelayHandoffTestStreamConnection_user$stream$people',
        path: ['me', 'friends', 'edges', 1],
      });
      await flush();
    });
    expect(renderer.toJSON()).toBe('P1,P2');
    await TestRenderer.act(async () => {
      sinks[0].complete();
      await flush();
    });
    // Once it ends, the next page follows the page's last edge.
    TestRenderer.act(() => {
      loadNext?.(2);
    });
    expect(client.requests).toEqual([
      expect.objectContaining({
        variables: expect.objectContaining({cursor: 'cursor:2'}),
      }),
    ]);
  });

  it("numbers a connection's edges after the client's edge counter", async () => {
    const {me, sink} = await serve();
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient();
    // The client's own ConnectionHandler numbered edges before.
    const connectionID = 'client:4:__useRelayHandoffTest_friends_connection';
    client.environment.commitUpdate(store => {
      store
        .create(connectionID, 'FriendsConnection')
        .setValue(5, '__connection_next_edge_index');
    });
    const hold = client.store.holdGC();
    component Friends(user: useRelayHandoffTestFriends_user$key) {
      const result = usePaginationFragment(FriendsFragment, user);
      return (result.data.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const renderer = render(client.environment, <Friends user={me.friends} />);
    expect(renderer.toJSON()).toBe('Ada');
    const connection = client.source.get(connectionID);
    expect(
      connection == null
        ? null
        : RelayModernRecord.getLinkedRecordIDs(connection, 'edges'),
    ).toEqual([`${connectionID}:edges:5`]);
    hold.dispose();
  });

  it('streams edges into the connection a client query wrote, as Relay does', async () => {
    const PaginationQuery = require('./__generated__/useRelayHandoffTestStreamConnectionPaginationQuery.graphql');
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
    const person = (name: string) => ({
      cursor: `cursor:${name}`,
      node: {__typename: 'User', id: name, name},
    });
    const result = serverQuery(server, StreamConnectionQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          friends: {
            edges: [person('P1')],
            pageInfo: {endCursor: 'cursor:P1', hasNextPage: true},
          },
          id: '4',
        },
      },
      extensions: {is_final: false},
    });
    const people = (await result).me?.people;
    if (people == null) {
      throw new Error('Expected a reference.');
    }
    const client = createClient();
    component People(user: useRelayHandoffTestStreamConnection_user$key) {
      const value = usePaginationFragment(StreamConnectionFragment, user);
      return (value.data.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const renderer = render(client.environment, <People user={people} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('P1');
    // The client's ConnectionHandler names the edges of this response after
    // the connection's next index (`edges:1`, `edges:2`), as the server's
    // names the edges of its next payload.
    TestRenderer.act(() => {
      client.environment.commitPayload(
        createOperationDescriptor(PaginationQuery, {id: '4'}),
        {
          node: {
            __typename: 'User',
            friends: {
              edges: [person('G1'), person('G2')],
              pageInfo: {endCursor: 'cursor:G2', hasNextPage: true},
            },
            id: '4',
          },
        },
      );
    });
    expect(renderer.toJSON()).toBe('G1,G2');
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: person('P2'),
        label: 'useRelayHandoffTestStreamConnection_user$stream$people',
        path: ['me', 'friends', 'edges', 1],
      });
      sinks[0].complete();
      await flush();
    });
    // As in any stream, the streamed edge joins the connection the client
    // query wrote.
    expect(renderer.toJSON()).toBe('G1,P2');
  });

  it("reads and retains handed-off @module data with the client loader's normalization", async () => {
    const ModuleQuery = require('./__generated__/RelayServerHandoffTestModuleQuery.graphql');
    const ModuleFragment = require('./__generated__/RelayServerHandoffTestModule_user.graphql');
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get: () => PlainNormalization,
        load: () => Promise.resolve(PlainNormalization),
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_RelayServerHandoffTestModule_user:
              'PlainUserNameRenderer.react',
            __module_operation_RelayServerHandoffTestModule_user:
              'RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            data: {id: 'data', text: 'Zuck'},
            plaintext: 'Zuck',
          },
        },
      },
    });
    sinks[0].complete();
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    component ModuleReader(user: RelayServerHandoffTestModule_user$key) {
      const data = useFragment(ModuleFragment, user);
      return data.nameRenderer == null ? 'none' : 'renderer';
    }
    // The client has not loaded the module: its loader's `get` returns null.
    const clientLoader: OperationLoader = {
      get: () => PlainNormalization,
      load: () => Promise.resolve(PlainNormalization),
    };
    // The reader reads the module's data, and a mounted root retains it,
    // including records it links to.
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    const renderer = render(client, <ModuleReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('renderer');
    store.__gc();
    expect(source.has('data')).toBe(true);
  });

  it('hands off the items a stream inside a loaded @module sends later', async () => {
    const ModuleStreamNormalization = require('./__generated__/useRelayHandoffTestModuleStreamName_name$normalization.graphql');
    const loader: OperationLoader = {
      get: () => ModuleStreamNormalization,
      load: () => Promise.resolve(ModuleStreamNormalization),
    };
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: loader,
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleStreamQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_useRelayHandoffTestModuleStream_user:
              'PlainUserNameRenderer.react',
            __module_operation_useRelayHandoffTestModuleStream_user:
              'useRelayHandoffTestModuleStreamName_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            user: {
              __typename: 'User',
              actors: [{__typename: 'User', id: 'a1', name: 'A'}],
              id: 'u2',
            },
          },
        },
      },
      extensions: {is_final: false},
    });
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    // The stream's next item, at its path through the loaded module's data.
    const label = 'useRelayHandoffTestModuleStreamName_name$stream$actors';
    sinks[0].next({
      data: {__typename: 'User', id: 'a2', name: 'B'},
      label,
      path: ['me', 'nameRenderer', 'user', 'actors', 1],
    });
    sinks[0].complete();
    const labels: Array<?string> = [];
    let next = await getRelayHandoff(user)?.next;
    while (next != null) {
      labels.push(next.payload.label);
      next = await next.next;
    }
    expect(labels).toEqual([label]);
    // A client that reads the root once the request ended has both items.
    component Actors(renderer: useRelayHandoffTestModuleStreamName_name$key) {
      const data = useFragment(ModuleStreamNameFragment, renderer);
      return (data.user?.actors ?? []).map(actor => actor?.name).join(',');
    }
    component ModuleStreamReader(
      user: useRelayHandoffTestModuleStream_user$key,
    ) {
      const data = useFragment(ModuleStreamFragment, user);
      return data.nameRenderer == null ? (
        'none'
      ) : (
        <Actors renderer={data.nameRenderer} />
      );
    }
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: loader,
      store: new Store(new RecordSource(), {operationLoader: loader}),
    });
    const renderer = render(client, <ModuleStreamReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('A,B');
  });

  it('hands off the items a stream inside a @module sends later when the server loader loads its split only asynchronously', async () => {
    const ModuleStreamNormalization = require('./__generated__/useRelayHandoffTestModuleStreamName_name$normalization.graphql');
    const loader: OperationLoader = {
      get: () => ModuleStreamNormalization,
      load: () => Promise.resolve(ModuleStreamNormalization),
    };
    // The server's loader never returns the split synchronously.
    const asyncOnlyLoader: OperationLoader = {
      get: () => null,
      load: () => Promise.resolve(ModuleStreamNormalization),
    };
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: asyncOnlyLoader,
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleStreamQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_useRelayHandoffTestModuleStream_user:
              'PlainUserNameRenderer.react',
            __module_operation_useRelayHandoffTestModuleStream_user:
              'useRelayHandoffTestModuleStreamName_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            user: {
              __typename: 'User',
              actors: [{__typename: 'User', id: 'a1', name: 'A'}],
              id: 'u2',
            },
          },
        },
      },
      extensions: {is_final: false},
    });
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    // The server's executor has loaded the split before the next item.
    await TestRenderer.act(() => flush());
    // The stream's next item, at its path through the loaded module's data.
    const label = 'useRelayHandoffTestModuleStreamName_name$stream$actors';
    sinks[0].next({
      data: {__typename: 'User', id: 'a2', name: 'B'},
      label,
      path: ['me', 'nameRenderer', 'user', 'actors', 1],
    });
    sinks[0].complete();
    const labels: Array<?string> = [];
    let next = await getRelayHandoff(user)?.next;
    while (next != null) {
      labels.push(next.payload.label);
      next = await next.next;
    }
    // The root's payload waits for the split, so it comes as a chunk too.
    expect(labels).toEqual([undefined, label]);
    // A client that reads the root once the request ended has both items.
    component Actors(renderer: useRelayHandoffTestModuleStreamName_name$key) {
      const data = useFragment(ModuleStreamNameFragment, renderer);
      return (data.user?.actors ?? []).map(actor => actor?.name).join(',');
    }
    component ModuleStreamReader(
      user: useRelayHandoffTestModuleStream_user$key,
    ) {
      const data = useFragment(ModuleStreamFragment, user);
      return data.nameRenderer == null ? (
        'none'
      ) : (
        <Actors renderer={data.nameRenderer} />
      );
    }
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: loader,
      store: new Store(new RecordSource(), {operationLoader: loader}),
    });
    const renderer = render(client, <ModuleStreamReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('A,B');
  });
  it('hands off @module data once the server loaded the module, and retains it', async () => {
    const ModuleQuery = require('./__generated__/RelayServerHandoffTestModuleQuery.graphql');
    const ModuleFragment = require('./__generated__/RelayServerHandoffTestModule_user.graphql');
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    // The server's loader loads the module after the payload that selects it,
    // so the first records name the module without its data or normalization.
    let loaded = false;
    let finishLoad: () => void = () => {};
    const loading = new Promise<typeof PlainNormalization>(resolve => {
      finishLoad = () => {
        loaded = true;
        resolve(PlainNormalization);
      };
    });
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get: () => (loaded ? PlainNormalization : null),
        load: () => loading,
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_RelayServerHandoffTestModule_user:
              'PlainUserNameRenderer.react',
            __module_operation_RelayServerHandoffTestModule_user:
              'RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            data: {id: 'data', text: 'Zuck'},
            plaintext: 'Zuck',
          },
        },
      },
      extensions: {is_final: false},
    });
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    component ModuleReader(user: RelayServerHandoffTestModule_user$key) {
      const data = useFragment(ModuleFragment, user);
      return data.nameRenderer == null ? 'none' : 'renderer';
    }
    const clientLoader: OperationLoader = {
      get: () => PlainNormalization,
      load: () => Promise.resolve(PlainNormalization),
    };
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    const renderer = render(client, <ModuleReader user={user} />);
    await TestRenderer.act(() => flush());
    // The payload that selects the module waits until the server can read
    // the module's data.
    expect(renderer.toJSON()).toBe('loading');
    await TestRenderer.act(async () => {
      finishLoad();
      await flush();
    });
    expect(renderer.toJSON()).toBe('renderer');
    expect(source.has('data')).toBe(true);
    // Then the root's retain keeps the module's data.
    store.__gc();
    expect(source.has('data')).toBe(true);
    sinks[0].complete();
    TestRenderer.act(() => renderer.unmount());
    await TestRenderer.act(() => flush());
    // The handoff, still held, keeps it.
    store.__gc();
    expect(source.has('data')).toBe(true);
  });

  it('retains handed-off @module data as any operation that selects it does', async () => {
    const ModuleNormalization = require('./__generated__/useRelayHandoffTestModuleArgsName_name$normalization.graphql');
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get: () => ModuleNormalization,
        load: () => Promise.resolve(ModuleNormalization),
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleArgsQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_useRelayHandoffTestModuleArgs_user:
              'PlainUserNameRenderer.react',
            __module_operation_useRelayHandoffTestModuleArgs_user:
              'useRelayHandoffTestModuleArgsName_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            data: {id: 'data', text: 'Zuck'},
            plaintext: 'Zuck',
          },
        },
      },
    });
    sinks[0].complete();
    const user = (await result).me?.client;
    const handoff = getRelayHandoff(user);
    if (user == null || handoff == null) {
      throw new Error('Expected a handed-off reference.');
    }
    component ModuleReader(user: useRelayHandoffTestModuleArgs_user$key) {
      const data = useFragment(ModuleArgsFragment, user);
      return data.nameRenderer == null ? 'none' : 'renderer';
    }
    const clientLoader: OperationLoader = {
      get: () => ModuleNormalization,
      load: () => Promise.resolve(ModuleNormalization),
    };
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    // Another operation that selects the same records, `@module` included.
    const other = store.retain(getHandoffOperation({...handoff, id: 'other'}));
    const renderer = render(client, <ModuleReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('renderer');
    store.__gc();
    expect(source.has('data')).toBe(true);
    // The other operation reads `@module` data with the client's loader, as
    // the handoff's root does, so it retains the data too.
    TestRenderer.act(() => renderer.unmount());
    await TestRenderer.act(() => flush());
    store.__gc();
    expect(source.has('data')).toBe(true);
    other.dispose();
  });

  it("binds each root's arguments to the one @module normalization the Store keeps", async () => {
    const ModuleNormalization = require('./__generated__/useRelayHandoffTestModuleArgsName_name$normalization.graphql');
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get: () => ModuleNormalization,
        load: () => Promise.resolve(ModuleNormalization),
      },
      store: new Store(new RecordSource()),
    });
    // Two roots of one client fragment select the same `@module` fragment,
    // one with `withData: true` (which selects `data`) and one with `false`.
    const withData = serverQuery(server, ModuleArgsQuery, {});
    const withoutData = serverQuery(server, ModuleArgsWithoutDataQuery, {});
    const response: GraphQLResponse = {
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_useRelayHandoffTestModuleArgs_user:
              'PlainUserNameRenderer.react',
            __module_operation_useRelayHandoffTestModuleArgs_user:
              'useRelayHandoffTestModuleArgsName_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            data: {id: 'data', text: 'Zuck'},
            plaintext: 'Zuck',
          },
        },
      },
    };
    sinks[0].next(response);
    sinks[1].next(response);
    sinks[0].complete();
    sinks[1].complete();
    const a = (await withData).me?.client;
    const b = (await withoutData).me?.client;
    if (a == null || b == null) {
      throw new Error('Expected references.');
    }
    component ModuleReader(user: useRelayHandoffTestModuleArgs_user$key) {
      const data = useFragment(ModuleArgsFragment, user);
      return data.nameRenderer == null ? 'none' : 'renderer';
    }
    const clientLoader: OperationLoader = {
      get: () => ModuleNormalization,
      load: () => Promise.resolve(ModuleNormalization),
    };
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    const readerA = render(client, <ModuleReader user={a} />);
    const readerB = render(client, <ModuleReader user={b} />);
    await TestRenderer.act(() => flush());
    expect([readerA.toJSON(), readerB.toJSON()]).toEqual([
      'renderer',
      'renderer',
    ]);
    store.__gc();
    expect(source.has('data')).toBe(true);
    // Only the root with `withData: true` reaches `data`.
    const reached = (ref: unknown) => {
      const handoff = getRelayHandoff(ref);
      if (handoff == null) {
        throw new Error('Expected a handed-off reference.');
      }
      const references: Set<string> = new Set();
      markReferences(
        source,
        getHandoffOperation(handoff).root,
        references,
        clientLoader,
      );
      return references.has('data');
    };
    expect([reached(a), reached(b)]).toEqual([true, false]);
    expect(readerB.toJSON()).toBe('renderer');
  });

  it('retains handed-off @module data bound by @arguments, and keeps collecting garbage', async () => {
    const ModuleNormalization = require('./__generated__/useRelayHandoffTestModuleArgsName_name$normalization.graphql');
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get: () => ModuleNormalization,
        load: () => Promise.resolve(ModuleNormalization),
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleArgsQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_useRelayHandoffTestModuleArgs_user:
              'PlainUserNameRenderer.react',
            __module_operation_useRelayHandoffTestModuleArgs_user:
              'useRelayHandoffTestModuleArgsName_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            data: {id: 'data', text: 'Zuck'},
            plaintext: 'Zuck',
          },
        },
      },
    });
    sinks[0].complete();
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    component ModuleReader(user: useRelayHandoffTestModuleArgs_user$key) {
      const data = useFragment(ModuleArgsFragment, user);
      return data.nameRenderer == null ? 'none' : 'renderer';
    }
    const clientLoader: OperationLoader = {
      get: () => ModuleNormalization,
      load: () => Promise.resolve(ModuleNormalization),
    };
    const steps: Array<() => void> = [];
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      gcScheduler: step => {
        steps.push(step);
      },
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    const renderer = render(client, <ModuleReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('renderer');

    // Scheduled collections run, keep the module's data (`data` is selected
    // only with the argument the `@module` selection passes) and collect
    // records nothing retains.
    const errors: Array<string> = [];
    const collect = (garbage: string) => {
      client.commitUpdate(proxies => {
        proxies.create(garbage, 'User');
      });
      store.scheduleGC();
      for (let step = steps.shift(); step != null; step = steps.shift()) {
        try {
          step();
        } catch (error) {
          errors.push(error.message);
        }
      }
      return source.has(garbage);
    };
    // A collection that threw would leave later ones unscheduled.
    expect([collect('garbage:1'), collect('garbage:2'), errors]).toEqual([
      false,
      false,
      [],
    ]);
    expect(source.has('data')).toBe(true);
  });

  it('keeps handed-off @module data after its reader unmounts', async () => {
    const ModuleNormalization = require('./__generated__/useRelayHandoffTestModuleArgsName_name$normalization.graphql');
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get: () => ModuleNormalization,
        load: () => Promise.resolve(ModuleNormalization),
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleArgsQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_useRelayHandoffTestModuleArgs_user:
              'PlainUserNameRenderer.react',
            __module_operation_useRelayHandoffTestModuleArgs_user:
              'useRelayHandoffTestModuleArgsName_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            data: {id: 'data', text: 'Zuck'},
            plaintext: 'Zuck',
          },
        },
      },
      extensions: {is_final: false},
    });
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    component ModuleReader(user: useRelayHandoffTestModuleArgs_user$key) {
      const data = useFragment(ModuleArgsFragment, user);
      return data.nameRenderer == null ? 'none' : 'renderer';
    }
    // The client has not loaded the module, so only the module operations
    // the handoff retains keep `data`.
    const clientLoader: OperationLoader = {
      get: () => ModuleNormalization,
      load: () => Promise.resolve(ModuleNormalization),
    };
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    const renderer = render(client, <ModuleReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('renderer');
    TestRenderer.act(() => renderer.unmount());
    await TestRenderer.act(() => flush());
    store.__gc();
    expect(source.has('data')).toBe(true);
    // The handoff, still held, keeps it once it ends too.
    await TestRenderer.act(async () => {
      sinks[0].complete();
      await flush();
    });
    store.__gc();
    expect(source.has('data')).toBe(true);
  });

  it('keeps @module data that arrives after the last reader unmounted', async () => {
    const ModuleNormalization = require('./__generated__/useRelayHandoffTestModuleArgsName_name$normalization.graphql');
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get: () => ModuleNormalization,
        load: () => Promise.resolve(ModuleNormalization),
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleArgsQuery, {});
    sinks[0].next({
      data: {me: {__typename: 'User', id: '4', nameRenderer: null}},
      extensions: {is_final: false},
    });
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    component ModuleReader(user: useRelayHandoffTestModuleArgs_user$key) {
      const data = useFragment(ModuleArgsFragment, user);
      return data.nameRenderer == null ? 'none' : 'renderer';
    }
    // The client has not loaded the module, so only the module operations
    // the handoff retains keep `data`.
    const clientLoader: OperationLoader = {
      get: () => ModuleNormalization,
      load: () => Promise.resolve(ModuleNormalization),
    };
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    const first = render(client, <ModuleReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(first.toJSON()).toBe('none');
    TestRenderer.act(() => first.unmount());
    await TestRenderer.act(() => flush());
    // The stream still extends the root's records, so it keeps them retained;
    // the module's data that arrives now is part of them.
    await TestRenderer.act(async () => {
      sinks[0].next({
        data: {
          me: {
            __typename: 'User',
            id: '4',
            nameRenderer: {
              __module_component_useRelayHandoffTestModuleArgs_user:
                'PlainUserNameRenderer.react',
              __module_operation_useRelayHandoffTestModuleArgs_user:
                'useRelayHandoffTestModuleArgsName_name$normalization.graphql',
              __typename: 'PlainUserNameRenderer',
              data: {id: 'data', text: 'Zuck'},
              plaintext: 'Zuck',
            },
          },
        },
        extensions: {is_final: false},
      });
      await flush();
    });
    store.__gc();
    expect(source.has('data')).toBe(true);
    const second = render(client, <ModuleReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(second.toJSON()).toBe('renderer');
    TestRenderer.act(() => second.unmount());
    // The handoff, still held, keeps it once it ends too.
    await TestRenderer.act(async () => {
      sinks[0].complete();
      await flush();
    });
    store.__gc();
    expect(source.has('data')).toBe(true);
  });

  it('binds the arguments of the @module selection that each @match chose', async () => {
    const ModuleNormalization = require('./__generated__/useRelayHandoffTestModuleArgsName_name$normalization.graphql');
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get: () => ModuleNormalization,
        load: () => Promise.resolve(ModuleNormalization),
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, ModuleTwoArgsQuery, {});
    // Both selections are the same record.
    const nameRenderer = (key: string) => ({
      [`__module_component_${key}`]: 'PlainUserNameRenderer.react',
      [`__module_operation_${key}`]:
        'useRelayHandoffTestModuleArgsName_name$normalization.graphql',
      __typename: 'PlainUserNameRenderer',
      data: {id: 'data', text: 'Zuck'},
      plaintext: 'Zuck',
    });
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          with: nameRenderer('useRelayHandoffTestModuleTwoArgs_user_with'),
          without: nameRenderer(
            'useRelayHandoffTestModuleTwoArgs_user_without',
          ),
        },
      },
    });
    sinks[0].complete();
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    const clientLoader: OperationLoader = {
      get: () => ModuleNormalization,
      load: () => Promise.resolve(ModuleNormalization),
    };
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    component TwoArgsReader(user: useRelayHandoffTestModuleTwoArgs_user$key) {
      const data = useFragment(ModuleTwoArgsFragment, user);
      return data.with == null ? 'none' : 'renderer';
    }
    const renderer = render(client, <TwoArgsReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('renderer');
    // `data` is selected only by the `@module` selection that passes
    // `withData: true`.
    store.__gc();
    expect(source.has('data')).toBe(true);
  });

  it('retains the data a nested @module selection binds with its @arguments', async () => {
    const Outer = require('./__generated__/useRelayHandoffTestNestedOuter_name$normalization.graphql');
    const Inner = require('./__generated__/useRelayHandoffTestNestedInner_name$normalization.graphql');
    const get = (reference: unknown) =>
      reference === 'useRelayHandoffTestNestedOuter_name$normalization.graphql'
        ? Outer
        : reference ===
            'useRelayHandoffTestNestedInner_name$normalization.graphql'
          ? Inner
          : null;
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const server = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {
        get,
        load: reference => Promise.resolve(get(reference)),
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(server, NestedQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          name: 'Zuck',
          nameRenderer: {
            __module_component_useRelayHandoffTestNestedCard_user:
              'Outer.react',
            __module_operation_useRelayHandoffTestNestedCard_user:
              'useRelayHandoffTestNestedOuter_name$normalization.graphql',
            __typename: 'PlainUserNameRenderer',
            plaintext: 'outer',
            user: {
              __typename: 'User',
              id: '5',
              nameRenderer: {
                __module_component_useRelayHandoffTestNestedOuter_name:
                  'Inner.react',
                __module_operation_useRelayHandoffTestNestedOuter_name:
                  'useRelayHandoffTestNestedInner_name$normalization.graphql',
                __typename: 'PlainUserNameRenderer',
                data: {id: 'data', text: 'T'},
                plaintext: 'inner',
              },
            },
          },
        },
      },
    });
    sinks[0].complete();
    const user = (await result).me?.client;
    if (user == null) {
      throw new Error('Expected a reference.');
    }
    const clientLoader: OperationLoader = {
      get,
      load: reference => Promise.resolve(get(reference)),
    };
    const source = new RecordSource();
    const store = new Store(source, {
      gcReleaseBufferSize: 0,
      operationLoader: clientLoader,
    });
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: clientLoader,
      store,
    });
    component NestedReader(user: useRelayHandoffTestNestedCard_user$key) {
      return useFragment(NestedCardFragment, user).name ?? '';
    }
    render(client, <NestedReader user={user} />);
    await TestRenderer.act(() => flush());
    expect(source.has('data')).toBe(true);
    store.__gc();
    expect(source.has('data')).toBe(true);
  });

  it('paginates a handed-off connection on the client', async () => {
    const {me, sink} = await serve();
    // Pagination waits for the page's own query, as with any parent query.
    sink.complete();
    await TestRenderer.act(() => flush());
    const client = createClient();
    let loadNext = null;
    component Friends(user: useRelayHandoffTestFriends_user$key) {
      const result = usePaginationFragment(FriendsFragment, user);
      loadNext = result.loadNext;
      return (result.data.friends?.edges ?? [])
        .map(edge => edge?.node?.name)
        .join(',');
    }
    const renderer = render(client.environment, <Friends user={me.friends} />);
    expect(renderer.toJSON()).toBe('Ada');
    await TestRenderer.act(() => flush());
    TestRenderer.act(() => {
      loadNext?.(1);
    });
    expect(client.requests).toEqual([
      {
        name: 'useRelayHandoffTestFriendsPaginationQuery',
        variables: {count: 1, cursor: 'cursor:5', id: '4'},
      },
    ]);
    await TestRenderer.act(async () => {
      client.responses[0].next({
        data: {
          node: {
            __typename: 'User',
            friends: {
              edges: [
                {
                  cursor: 'cursor:6',
                  node: {__typename: 'User', id: '6', name: 'Grace'},
                },
              ],
              pageInfo: {endCursor: 'cursor:6', hasNextPage: false},
            },
            id: '4',
          },
        },
      });
      client.responses[0].complete();
    });
    expect(renderer.toJSON()).toBe('Ada,Grace');

    // A fresh handoff of the same connection (e.g. after a navigation) must
    // not move the client's edge counter back.
    const fresh = await serve();
    fresh.sink.complete();
    await TestRenderer.act(() => flush());
    TestRenderer.act(() => {
      renderer.update(
        <RelayEnvironmentProvider environment={client.environment}>
          <ErrorBoundary>
            <React.Suspense fallback="loading">
              <Friends user={fresh.me.friends} />
            </React.Suspense>
          </ErrorBoundary>
        </RelayEnvironmentProvider>,
      );
    });
    await TestRenderer.act(() => flush());
    TestRenderer.act(() => {
      loadNext?.(1);
    });
    expect(client.requests.length).toBe(2);
    await TestRenderer.act(async () => {
      client.responses[1].next({
        data: {
          node: {
            __typename: 'User',
            friends: {
              edges: [
                {
                  cursor: 'cursor:7',
                  node: {__typename: 'User', id: '7', name: 'Linus'},
                },
              ],
              pageInfo: {endCursor: 'cursor:7', hasNextPage: false},
            },
            id: '4',
          },
        },
      });
      client.responses[1].complete();
    });
    // The fresh list replaced the client's, and the new edge did not collide
    // with the one the client created before.
    expect(renderer.toJSON()).toBe('Ada,Linus');
  });
  describe('with a provider whose value differs in the browser', () => {
    function getScale(variables: {...}): unknown {
      const name = Object.keys(variables).find(key =>
        key.startsWith('__relay_internal__pv__'),
      );
      return name == null ? undefined : variables[name];
    }

    function friend(id: string, name: string, scale: unknown) {
      return {
        cursor: `cursor:${id}`,
        node: {
          __typename: 'User',
          id,
          name,
          profilePicture: {uri: `${id}@${String(scale)}`},
        },
      };
    }

    let refetch = null;
    let loadNext = null;
    component Friends(user: useRelayHandoffTestScaled_user$key) {
      const result = usePaginationFragment(ScaledFragment, user);
      refetch = result.refetch;
      loadNext = result.loadNext;
      return (result.data.friends?.edges ?? [])
        .map(
          edge =>
            `${edge?.node?.name ?? ''}:${edge?.node?.profilePicture?.uri ?? ''}`,
        )
        .join(',');
    }

    afterEach(() => {
      providerState.scale = [1];
    });

    it.each([[[1]], [null]])(
      "paginates and refetches a handed-off reference with the server's value %j",
      async (serverScale: ?ReadonlyArray<number>) => {
        providerState.scale = serverScale;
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
        const result = serverQuery(server, ScaledQuery, {});
        sinks[0].next({
          data: {
            me: {
              __typename: 'User',
              friends: {
                edges: [friend('5', 'Ada', serverScale)],
                pageInfo: {endCursor: 'cursor:5', hasNextPage: true},
              },
              id: '4',
            },
          },
        });
        sinks[0].complete();
        const user = (await result).me?.friends;
        if (user == null) {
          throw new Error('Expected a reference.');
        }

        providerState.scale = [2];
        const client = createClient();
        const renderer = render(client.environment, <Friends user={user} />);
        await TestRenderer.act(() => flush());
        TestRenderer.act(() => {
          loadNext?.(1);
        });
        const scale = getScale(client.requests[0].variables);
        expect(scale).toEqual(serverScale);
        await TestRenderer.act(async () => {
          client.responses[0].next({
            data: {
              node: {
                __typename: 'User',
                friends: {
                  edges: [friend('6', 'Grace', scale)],
                  pageInfo: {endCursor: 'cursor:6', hasNextPage: false},
                },
                id: '4',
              },
            },
          });
          client.responses[0].complete();
        });
        expect(renderer.toJSON()).toBe(
          `Ada:5@${String(serverScale)},Grace:6@${String(serverScale)}`,
        );

        TestRenderer.act(() => {
          refetch?.({}, {fetchPolicy: 'network-only'});
        });
        expect(getScale(client.requests[1].variables)).toEqual(serverScale);
      },
    );

    it("refetches an ordinary reference with the browser's value", async () => {
      providerState.scale = [1];
      const client = createClient();
      const operation = createOperationDescriptor(ScaledClientQuery, {});
      client.environment.retain(operation);
      client.environment.commitPayload(operation, {
        me: {
          __typename: 'User',
          friends: {
            edges: [friend('5', 'Ada', [1])],
            pageInfo: {endCursor: 'cursor:5', hasNextPage: true},
          },
          id: '4',
        },
      });
      component Page() {
        const data = useLazyLoadQuery(
          ScaledClientQuery,
          {},
          {fetchPolicy: 'store-only'},
        );
        return data.me == null ? null : <Friends user={data.me} />;
      }
      const renderer = render(client.environment, <Page />);
      expect(renderer.toJSON()).toBe('Ada:5@1');

      providerState.scale = [2];
      TestRenderer.act(() => {
        loadNext?.(1);
      });
      expect(getScale(client.requests[0].variables)).toEqual([2]);
      TestRenderer.act(() => {
        refetch?.({}, {fetchPolicy: 'network-only'});
      });
      expect(getScale(client.requests[1].variables)).toEqual([2]);
    });
  });

  it('reads a fragment with a provided variable using the server value', async () => {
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
    const result = serverQuery(server, ProvidedQuery, {});
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Zuck'}}});
    sinks[0].complete();
    const user = (await result).me?.provided;
    if (user == null) {
      throw new Error('Expected a user.');
    }
    const client = createClient();
    const renderer = render(client.environment, <ProvidedName user={user} />);
    expect(renderer.toJSON()).toBe('Zuck');
    expect(client.requests).toEqual([]);
  });

  it('carries field errors to @catch and @throwOnFieldError readers', async () => {
    const payload: GraphQLResponse = {
      data: {me: {__typename: 'User', id: '4', lastName: null}},
      errors: [{message: 'Last name failed', path: ['me', 'lastName']}],
    };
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
    const result = serverQuery(server, FieldErrorQuery, {});
    sinks[0].next(payload);
    sinks[0].complete();
    const me = (await result).me;
    if (me == null) {
      throw new Error('Expected me.');
    }

    const client = createClient();
    const caught = render(
      client.environment,
      <CaughtLastName user={me.caught} />,
    );
    const thrown = render(
      client.environment,
      <ThrownLastName user={me.thrown} />,
    );
    expect(caught.toJSON()).toBe('caught 1 error(s)');
    expect(thrown.toJSON()).toMatch(/^error: .*Message: Last name failed$/);
    expect(client.requests).toEqual([]);

    // The client stores the error as it would had it fetched the field itself.
    const fetched = createClient();
    fetched.environment
      .execute({
        operation: createOperationDescriptor(FieldErrorClientQuery, {}),
      })
      .subscribe({});
    fetched.responses[0].next(payload);
    fetched.responses[0].complete();
    const handedOff = client.source.get('4');
    const own = fetched.source.get('4');
    if (handedOff == null || own == null) {
      throw new Error('Expected both records.');
    }
    expect(RelayModernRecord.getErrors(handedOff, 'lastName')).toEqual(
      RelayModernRecord.getErrors(own, 'lastName'),
    );
    expect(RelayModernRecord.getErrors(handedOff, 'lastName')).toEqual([
      expect.objectContaining({message: 'Last name failed'}),
    ]);
  });

  describe('with two server queries that hand off the same list', () => {
    const createServer = () =>
      createActorsServer(config => new Environment(config));

    it('keeps the list of the last payload to arrive, whichever root sent it', async () => {
      const {second, twin} = await serveOverlappingActors(
        createServer(),
        'truncated',
      );
      const client = createClient();
      const renderer = render(
        client.environment,
        <>
          <ActorNames user={second} />
          <ActorNames user={twin} />
        </>,
      );
      await TestRenderer.act(() => flush());
      // Each root delivers its own request's payloads: the second request's
      // items arrive last, as in the server's Store.
      expect(renderer.toJSON()).toEqual(['Ada,Grace,Linus', 'Ada,Grace,Linus']);
    });

    it('keeps every item when a root appends to a list another root cut back meanwhile', async () => {
      // The twin's root sends the list cut back to Ada, then the second root
      // sends Ada, Grace, Linus and appends Margaret. The readers render
      // before those payloads arrive, which then apply in the order they
      // arrive. (No order holds across roots beyond that: of payloads that
      // are all here already, the last one the client executes wins.)
      for (const finishLater of [true]) {
        for (const order of ['twin first', 'second first']) {
          const {finish, second, twin} = await serveOverlappingActors(
            createServer(),
            'batched',
            finishLater,
          );
          const client = createClient();
          const readers =
            order === 'twin first'
              ? [
                  <ActorNames key="twin" user={twin} />,
                  <ActorNames key="second" user={second} />,
                ]
              : [
                  <ActorNames key="second" user={second} />,
                  <ActorNames key="twin" user={twin} />,
                ];
          const renderer = render(client.environment, <>{readers}</>);
          await TestRenderer.act(() => flush());
          await TestRenderer.act(async () => {
            finish();
            await flush();
          });
          expect([order, finishLater, renderer.toJSON()]).toEqual([
            order,
            finishLater,
            ['Ada,Grace,Linus,Margaret', 'Ada,Grace,Linus,Margaret'],
          ]);
        }
      }
    });

    it("delivers a root its own request's payloads, whatever another request wrote since", async () => {
      // The second request cut the server's list back to Ada after the twin's
      // item arrived: a write the twin's own payloads did not make.
      const {twin} = await serveOverlappingActors(createServer(), 'truncated');
      const client = createClient();
      const renderer = render(client.environment, <ActorNames user={twin} />);
      await TestRenderer.act(() => flush());
      expect(renderer.toJSON()).toEqual('Ada,Grace');
    });

    it('writes the records of a root that renders later over newer ones', async () => {
      const server = createServer();
      // Two roots whose records are older than all the others: Ada only.
      const early = server.start('A');
      early.next(actorsPayload([ADA]));
      early.complete();
      const earlyActors = await early.actors();
      // The Store has its data, so it reads it from there.
      const laterActors = await server.start('B').actors();
      const {second} = await serveOverlappingActors(server, 'truncated');
      const client = new Environment({
        network: Network.create(() => Observable.create(() => {})),
        store: new Store(new RecordSource(), {gcReleaseBufferSize: 0}),
      });
      const renderer = render(client, <ActorNames user={second} />);
      await TestRenderer.act(() => flush());
      expect(renderer.toJSON()).toEqual('Ada,Grace,Linus');
      // A root with older records renders once the newest are shown: its
      // records are the last to arrive.
      TestRenderer.act(() => {
        renderer.update(
          <RelayEnvironmentProvider environment={client}>
            <ErrorBoundary>
              <React.Suspense fallback="loading">
                <ActorNames user={second} />
                <ActorNames user={earlyActors} />
              </React.Suspense>
            </ErrorBoundary>
          </RelayEnvironmentProvider>,
        );
      });
      await TestRenderer.act(() => flush());
      expect(renderer.toJSON()).toEqual(['Ada', 'Ada']);
      TestRenderer.act(() => renderer.unmount());
      await TestRenderer.act(() => flush());
      // A root of the request that renders later writes its records as a new
      // one would.
      const next = render(client, <ActorNames user={laterActors} />);
      await TestRenderer.act(() => flush());
      expect(next.toJSON()).toEqual('Ada');
    });
  });
});
