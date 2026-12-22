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

import type {RelayHandoff, RelayHandoffChunk} from '../RelayHandoff';
import type {RelayServerHandoffTestQuery$variables} from './__generated__/RelayServerHandoffTestQuery.graphql';
import type {Fragment, FragmentType, IEnvironment} from 'relay-runtime';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {getRelayHandoff} = require('../RelayHandoff');
const RelayServerHandoff = require('../RelayServerHandoff');
const serverQuery = require('../serverQuery');
const {readServerFragment} = require('../useServerFragment');
const {
  Environment,
  Network,
  Observable,
  Record: RelayModernRecord,
  RecordSource,
  Store,
  createOperationDescriptor,
  graphql,
  readInlineData,
} = require('relay-runtime');
const {
  MultiActorEnvironment,
  getActorIdentifier,
} = require('relay-runtime/multi-actor-environment');

const Query = graphql`
  query RelayServerHandoffTestQuery($size: [Int], $secret: Boolean!) @server {
    me {
      name
      username @include(if: $secret)
      ...RelayServerHandoffTestClient_user @alias(as: "client")
      ...RelayServerHandoffTestArgs_user
        @alias(as: "args")
        @arguments(scale: [2])
      ...RelayServerHandoffTestServer_user
      ...RelayServerHandoffTestDeferred_user
        @alias(as: "deferred")
        @defer(label: "deferred")
      friends(first: 3) {
        edges {
          node {
            ...RelayServerHandoffTestClient_user @alias(as: "client")
          }
        }
      }
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestClient_user on User {
    lastName
    profilePicture(size: $size) {
      uri
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestArgs_user on User
  @argumentDefinitions(scale: {type: "[Int]", defaultValue: [1]}) {
    scaled: profilePicture(size: $scale) {
      uri
    }
  }
`;

const ShadowingArgsQuery = graphql`
  query RelayServerHandoffTestShadowingArgsQuery @server {
    me {
      ...RelayServerHandoffTestShadowingArgs_user
        @alias(as: "client")
        @arguments(hasOwnProperty: [2])
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestShadowingArgs_user on User
  @argumentDefinitions(hasOwnProperty: {type: "[Int]", defaultValue: [1]}) {
    scaled: profilePicture(size: $hasOwnProperty) {
      uri
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestDeferred_user on User {
    emailAddresses
  }
`;

const ServerFragment = graphql`
  fragment RelayServerHandoffTestServer_user on User @server {
    alternate_name
    ...RelayServerHandoffTestInline_user
    ...RelayServerHandoffTestClient_user @alias(as: "nested")
  }
`;

const InlineFragment = graphql`
  fragment RelayServerHandoffTestInline_user on User @inline {
    firstName
  }
`;

const ResolverQuery = graphql`
  query RelayServerHandoffTestResolverQuery @server {
    me {
      relayServerHandoffTestJoined
      ...RelayServerHandoffTestResolverServer_user
    }
  }
`;

const ResolverServerFragment = graphql`
  fragment RelayServerHandoffTestResolverServer_user on User @server {
    relayServerHandoffTestJoined
    ...RelayServerHandoffTestDeferred_user @alias(as: "client")
  }
`;

const AbstractQuery = graphql`
  query RelayServerHandoffTestAbstractQuery @server {
    me {
      ...RelayServerHandoffTestAbstract_user @alias(as: "client")
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestAbstract_user on User {
    name
    ...RelayServerHandoffTestAbstractDeferred_user @defer(label: "abstract")
  }
`;

graphql`
  fragment RelayServerHandoffTestAbstractDeferred_user on User {
    ... on Named {
      name
    }
  }
`;

const UnionQuery = graphql`
  query RelayServerHandoffTestUnionQuery @server {
    me {
      nameRenderer {
        ...RelayServerHandoffTestPlainName_name @alias(as: "plain")
        ... on MarkdownUserNameRenderer {
          data {
            markup
          }
        }
      }
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestPlainName_name on PlainUserNameRenderer {
    data {
      text
    }
  }
`;

const ModuleQuery = graphql`
  query RelayServerHandoffTestModuleQuery @server {
    me {
      ...RelayServerHandoffTestModule_user @alias(as: "client")
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestModule_user on User {
    nameRenderer @match {
      ...RelayServerHandoffTestPlainUserNameRenderer_name
        @module(name: "PlainUserNameRenderer.react")
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestPlainUserNameRenderer_name on PlainUserNameRenderer {
    plaintext
    data {
      text
    }
  }
`;

const TwoModulesQuery = graphql`
  query RelayServerHandoffTestTwoModulesQuery @server {
    me {
      ...RelayServerHandoffTestTwoModules_user @alias(as: "client")
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestTwoModules_user on User {
    ...RelayServerHandoffTestModuleA_user
    ...RelayServerHandoffTestModuleB_user
  }
`;

graphql`
  fragment RelayServerHandoffTestModuleA_user on User {
    nameRenderer @match {
      ...RelayServerHandoffTestPlainUserNameRenderer_name
        @module(name: "APlainUserNameRenderer.react")
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestModuleB_user on User {
    nameRenderer @match {
      ...RelayServerHandoffTestPlainUserNameRenderer_name
        @module(name: "BPlainUserNameRenderer.react")
    }
  }
`;

const moduleResponse = {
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
};

const StreamQuery = graphql`
  query RelayServerHandoffTestStreamQuery @server {
    me {
      ...RelayServerHandoffTestStream_user @alias(as: "client")
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestStream_user on User {
    friends(first: 100) {
      edges @stream(initial_count: 1, label: "edges") {
        node {
          name
        }
      }
    }
  }
`;

const StreamConnectionQuery = graphql`
  query RelayServerHandoffTestStreamConnectionQuery @server {
    me {
      ...RelayServerHandoffTestStreamConnection_user @alias(as: "client")
      ...RelayServerHandoffTestDeferred_user
        @alias(as: "deferred")
        @defer(label: "connectionDeferred")
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestStreamConnection_user on User {
    friends(first: 100)
      @connection(key: "RelayServerHandoffTestStreamConnection_friends") {
      edges @stream(initial_count: 1, label: "edges") {
        node {
          name
        }
      }
    }
  }
`;

const StreamTargetQuery = graphql`
  query RelayServerHandoffTestStreamTargetQuery @server {
    me {
      ...RelayServerHandoffTestStreamTarget_user @alias(as: "client")
    }
  }
`;

graphql`
  fragment RelayServerHandoffTestStreamTarget_user on User {
    friends(first: 10) {
      edges @stream(initial_count: 1, label: "edges") {
        node {
          name
          friends(first: 3) {
            edges {
              node {
                name
              }
            }
          }
        }
      }
    }
  }
`;

// A server fragment read as a promise.
function serverRead<TFragmentType extends FragmentType, TData>(
  environment: IEnvironment,
  fragment: Fragment<TFragmentType, TData>,
  fragmentRef: {readonly $fragmentSpreads: TFragmentType, ...},
): Promise<TData> {
  const read = readServerFragment(environment, fragment, fragmentRef);
  return new Promise((resolve, reject) => read.then(resolve, reject));
}

function createServer() {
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
  return {environment, sinks};
}

function friend(id: string, lastName: string) {
  return {
    cursor: `cursor:${id}`,
    node: {
      __typename: 'User',
      id,
      lastName,
      profilePicture: {uri: `${id}.jpg`},
    },
  };
}

const ME = {
  __typename: 'User',
  alternate_name: 'SECRET_ALTERNATE_NAME',
  firstName: 'Mark',
  friends: {edges: [friend('5', 'Lovelace'), friend('6', 'Hopper')]},
  id: '4',
  lastName: 'Zuckerberg',
  name: 'SECRET_SERVER_NAME',
  profilePicture: {uri: '4.jpg'},
  scaled: {uri: '4@2x.jpg'},
  username: 'SECRET_USERNAME',
};

function getHandoff(ref: unknown): RelayHandoff {
  const handoff = getRelayHandoff(ref);
  if (handoff == null) {
    throw new Error('Expected a handed-off fragment reference.');
  }
  return handoff;
}

async function start() {
  const server = createServer();
  const variables: RelayServerHandoffTestQuery$variables = {
    secret: true,
    size: [32],
  };
  const result = serverQuery(server.environment, Query, variables);
  server.sinks[0].next({data: {me: ME}, extensions: {is_final: false}});
  const data = await result;
  const me = data.me;
  if (me == null) {
    throw new Error('Expected me.');
  }
  return {...server, me};
}

// A copy of a compiled query whose `@module` selections name their modules
// by provider functions, as the compiler emits them without Haste.
declare function withModuleProviders<T>(query: T, provider: () => unknown): T;
function withModuleProviders(query: unknown, provider: unknown): unknown {
  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return value.map(visit);
    }
    if (value == null || typeof value !== 'object') {
      return value;
    }
    const copy: {[key: string]: unknown} = {};
    Object.keys(value).forEach(key => {
      copy[key] = visit(value[key]);
    });
    if (copy.kind === 'ModuleImport') {
      copy.componentModuleProvider = provider;
      copy.operationModuleProvider = provider;
    }
    return copy;
  };
  return visit(query);
}

describe('RelayServerHandoff', () => {
  it("hands off only a client fragment's data, with the variables it reads", async () => {
    const {me} = await start();
    const handoff = getHandoff(me.client);
    expect(handoff.dataID).toBe('4');
    expect(handoff.typeName).toBe('User');
    expect(handoff.variables).toEqual({size: [32]});
    // The response the client fragment's normalization reads.
    expect(handoff.payload).toEqual({
      data: {
        lastName: 'Zuckerberg',
        profilePicture: {uri: '4.jpg'},
      },
    });
    // The reference crosses as its ID, fragment arguments and handoff.
    expect(Object.keys(me.client).sort()).toEqual([
      '__fragments',
      '__handoff',
      '__id',
    ]);
    const serialized = JSON.stringify(me.client);
    expect(serialized).not.toContain('SECRET');
    expect(serialized).not.toContain('RelayServerHandoffTestQuery');
    expect(serialized).not.toContain('"secret"');
    // A server fragment reference keeps its owner and fragments, but
    // serializing it sends neither.
    expect(Object.getOwnPropertyDescriptor(me, '__fragments')).toEqual(
      expect.objectContaining({enumerable: false}),
    );
    expect(Object.getOwnPropertyDescriptor(me, '__fragmentOwner')).toEqual(
      expect.objectContaining({enumerable: false}),
    );
  });

  it('returns values that are not plain objects as they are', async () => {
    const server = createServer();
    const result = serverQuery(server.environment, ResolverQuery, {});
    server.sinks[0].next({data: {me: {__typename: 'User', id: '4'}}});
    server.sinks[0].complete();
    const me = (await result).me;
    if (me == null) {
      throw new Error('Expected me.');
    }
    // The Resolver returns a `Date`.
    expect(me.relayServerHandoffTestJoined).toEqual(new Date(0));
    const data = await serverRead(
      server.environment,
      ResolverServerFragment,
      me,
    );
    expect(data.relayServerHandoffTestJoined).toEqual(new Date(0));
    expect(getHandoff(data.client).dataID).toBe('4');
  });

  it('sends a type record change that only a refinement reads', async () => {
    const server = createServer();
    const result = serverQuery(server.environment, AbstractQuery, {});
    server.sinks[0].next({
      data: {me: {__typename: 'User', id: '4', name: 'Ada'}},
      extensions: {is_final: false},
    });
    const handoff = getHandoff((await result).me?.client);
    // The deferred payload only learns that `User` implements `Named`.
    server.sinks[0].next({
      data: {__isNamed: 'User', __typename: 'User', id: '4', name: 'Ada'},
      label: 'RelayServerHandoffTestAbstract_user$defer$abstract',
      path: ['me'],
    });
    server.sinks[0].complete();
    const chunk = await handoff.next;
    // The client fragment's deferred payload, from the root.
    expect(chunk?.payload).toEqual({
      data: {__isNamed: 'User', name: 'Ada'},
      label: 'RelayServerHandoffTestAbstract_user$defer$abstract',
      path: [],
    });
  });

  // graphql-js leaves out (does not announce) a deferred fragment whose fields
  // an earlier result already sent; the server's executor applies it with that
  // result.
  it.each([
    [
      {
        data: {
          me: {__isNamed: 'User', __typename: 'User', id: '4', name: 'Ada'},
        },
        hasNext: true,
        pending: [],
      },
      {hasNext: false},
    ],
  ])(
    'sends a deferred fragment that a response in the incremental delivery format left out',
    async (first, last) => {
      const server = createServer();
      const result = serverQuery(server.environment, AbstractQuery, {});
      server.sinks[0].next(first);
      const handoff = getHandoff((await result).me?.client);
      expect(handoff.payload).toEqual({
        data: {name: 'Ada'},
      });
      const chunk = await handoff.next;
      expect(chunk?.payload).toEqual({
        data: {__isNamed: 'User', name: 'Ada'},
        label: 'RelayServerHandoffTestAbstract_user$defer$abstract',
        path: [],
      });
      server.sinks[0].next(last);
      server.sinks[0].complete();
      expect(await chunk?.next).toBe(null);
    },
  );

  it('normalizes a client fragment on a union member only for that member', async () => {
    const server = createServer();
    const result = serverQuery(server.environment, UnionQuery, {});
    server.sinks[0].next({
      data: {
        me: {
          id: '4',
          nameRenderer: {
            __typename: 'MarkdownUserNameRenderer',
            data: {id: 'data', markup: 'markup'},
          },
        },
      },
    });
    expect((await result).me?.nameRenderer?.plain).toBe(null);
    expect(server.environment.getStore().getSource().get('data')).toEqual({
      __id: 'data',
      __typename: 'MarkdownUserNameData',
      id: 'data',
      markup: 'markup',
    });
  });

  it("maps a client fragment's arguments to its normalization's variables", async () => {
    const {me} = await start();
    // `@no_inline` normalization operations prefix their arguments with the
    // fragment name.
    expect(getHandoff(me.args).variables).toEqual({
      RelayServerHandoffTestArgs_user$scale: [2],
    });
    expect(getHandoff(me.args).payload?.data).toEqual({
      scaled: {uri: '4@2x.jpg'},
    });
  });

  it('maps a client fragment argument named like an `Object` method', async () => {
    const server = createServer();
    const result = serverQuery(server.environment, ShadowingArgsQuery, {});
    server.sinks[0].next({data: {me: ME}, extensions: {is_final: false}});
    const me = (await result).me;
    expect(getHandoff(me?.client).variables).toEqual({
      RelayServerHandoffTestShadowingArgs_user$hasOwnProperty: [2],
    });
  });

  it('hands off each reference in a list, one handoff per root', async () => {
    const {environment, me} = await start();
    const edges = me.friends?.edges ?? [];
    expect(edges.map(edge => getHandoff(edge?.node?.client).dataID)).toEqual([
      '5',
      '6',
    ]);
    expect(getHandoff(edges[0]?.node?.client).payload?.data).toEqual({
      lastName: 'Lovelace',
      profilePicture: {uri: '5.jpg'},
    });

    // A server fragment read hands off the client references in its data,
    // sharing the handoff of a root that was already handed off.
    const server = await serverRead(environment, ServerFragment, me);
    expect(getHandoff(server.nested)).toBe(getHandoff(me.client));
    expect(server.alternate_name).toBe('SECRET_ALTERNATE_NAME');
    // `@inline` data stays readable on the server.
    expect(readInlineData(InlineFragment, server)).toEqual({firstName: 'Mark'});
    expect(JSON.stringify(server.nested)).not.toContain('SECRET');
  });

  it('sends a root whose data the query defers once that data arrives, and ends with null', async () => {
    const {me, sinks} = await start();
    const handoff = getHandoff(me.deferred);
    // The root's data is the query's deferred fragment's: none is here yet.
    expect(handoff.payload).toBe(null);
    sinks[0].next({
      data: {emailAddresses: ['zuck@example.com'], id: '4'},
      label: 'RelayServerHandoffTestQuery$defer$deferred',
      path: ['me'],
    });
    const chunk = await handoff.next;
    expect(chunk?.payload).toEqual({
      data: {emailAddresses: ['zuck@example.com']},
    });
    sinks[0].complete();
    expect(await chunk?.next).toBe(null);
  });

  it("hands off only the query's own payloads, not a later write to the Store", async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const environment = new Environment({
      // Edges named after their node, so a replaced item changes the list.
      getDataID: (value, typeName) => {
        const node = typeName === 'FriendsEdge' ? value.node : null;
        return node != null && typeof node === 'object'
          ? `edge:${String(node.id)}`
          : value.id;
      },
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      store: new Store(new RecordSource()),
    });
    const edge = (id: string) => ({
      cursor: id,
      node: {__typename: 'User', id, name: id},
    });
    const result = serverQuery(environment, StreamQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          friends: {edges: [edge('f0'), edge('f1'), edge('f2')]},
          id: '4',
        },
      },
      extensions: {is_final: false},
    });
    const data = await result;
    const handoff = getHandoff(data.me?.client);
    // Another write to the server's Store (here a payload of the query's own
    // operation that no network response made) replaces the middle item and
    // appends one. Only the payloads the request receives are handed off.
    environment.commitPayload(createOperationDescriptor(StreamQuery, {}), {
      me: {
        __typename: 'User',
        friends: {edges: [edge('f0'), edge('fx'), edge('f2'), edge('f3')]},
        id: '4',
      },
    });
    sinks[0].complete();
    expect(await handoff.next).toBe(null);
    expect(handoff.payload?.data?.friends).toEqual({
      edges: ['f0', 'f1', 'f2'].map(id => ({node: {id, name: id}})),
    });
  });

  it("fails a root's chunks when the request completes without its data", async () => {
    const {me, sinks} = await start();
    const handoff = getHandoff(me.deferred);
    // The deferred payload never arrives.
    sinks[0].complete();
    await expect(handoff.next).rejects.toThrow(
      'Relay: The server query completed without the data of',
    );
  });

  it('fails a root created after the request completed without its data', async () => {
    const {environment, sinks} = createServer();
    const variables: RelayServerHandoffTestQuery$variables = {
      secret: true,
      size: [32],
    };
    const result = serverQuery(environment, Query, variables);
    // The request completes, without the deferred payload, before the
    // query's data (and so any root) is read.
    sinks[0].next({data: {me: ME}, extensions: {is_final: false}});
    sinks[0].complete();
    const data = await result;
    await expect(getHandoff(data.me?.deferred).next).rejects.toThrow(
      'Relay: The server query completed without the data of',
    );
    expect(await getHandoff(data.me?.client).next).toBe(null);
  });

  it("sends a root's field errors with its payload", async () => {
    const server = createServer();
    const variables: RelayServerHandoffTestQuery$variables = {
      secret: false,
      size: [32],
    };
    const result = serverQuery(server.environment, Query, variables);
    server.sinks[0].next({
      data: {me: {...ME, lastName: null}},
      errors: [{message: 'Last name failed', path: ['me', 'lastName']}],
      extensions: {is_final: false},
    });
    const handoff = getHandoff((await result).me?.client);
    expect(handoff.payload).toEqual({
      data: {
        lastName: null,
        profilePicture: {uri: '4.jpg'},
      },
      errors: [{message: 'Last name failed', path: ['lastName']}],
    });
  });

  it('fails only the roots whose data a failed request did not deliver', async () => {
    const {me, sinks} = await start();
    sinks[0].error(new Error('stream failed'));
    await expect(getHandoff(me.deferred).next).rejects.toThrow('stream failed');
    // Complete roots end normally.
    expect(await getHandoff(me.client).next).toBe(null);
    expect(await getHandoff(me.args).next).toBe(null);
  });

  it('fails only the incomplete roots created after the request failed', async () => {
    const {environment, sinks} = createServer();
    const variables: RelayServerHandoffTestQuery$variables = {
      secret: true,
      size: [32],
    };
    const result = serverQuery(environment, Query, variables);
    sinks[0].next({data: {me: ME}, extensions: {is_final: false}});
    sinks[0].error(new Error('stream failed'));
    const data = await result;
    await expect(getHandoff(data.me?.deferred).next).rejects.toThrow(
      'stream failed',
    );
    expect(await getHandoff(data.me?.client).next).toBe(null);
  });

  it('hands off @module data with the names the client loads its module by', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    const operationLoader = {
      get: () => PlainNormalization,
      load: () => Promise.resolve(PlainNormalization),
    };
    const environment = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader,
      // With the loader, the Store can check the root's `@module` data when
      // the request completes.
      store: new Store(new RecordSource(), {operationLoader}),
    });
    const result = serverQuery(environment, ModuleQuery, {});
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
    const data = await result;
    const handoff = getHandoff(data.me?.client);
    expect(await handoff.next).toBe(null);
    // The module's names, which the client's normalizer reads from the
    // response, and its data, which the client normalizes with the module's
    // normalization from its own operation loader.
    expect(handoff.payload?.data).toEqual({
      nameRenderer: {
        __module_component_RelayServerHandoffTestModule_user:
          'PlainUserNameRenderer.react',
        __module_operation_RelayServerHandoffTestModule_user:
          'RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql',
        __typename: 'PlainUserNameRenderer',
        data: {id: 'data', text: 'Zuck'},
        plaintext: 'Zuck',
      },
    });
  });

  it('hands off the @module data of two fragments that select the same field', async () => {
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const environment = new Environment({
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
    const result = serverQuery(environment, TwoModulesQuery, {});
    const operation =
      'RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql';
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_RelayServerHandoffTestModuleA_user:
              'APlainUserNameRenderer.react',
            __module_component_RelayServerHandoffTestModuleB_user:
              'BPlainUserNameRenderer.react',
            __module_operation_RelayServerHandoffTestModuleA_user: operation,
            __module_operation_RelayServerHandoffTestModuleB_user: operation,
            __typename: 'PlainUserNameRenderer',
            data: {id: 'data', text: 'Zuck'},
            plaintext: 'Zuck',
          },
        },
      },
    });
    sinks[0].complete();
    const me = (await result).me;
    const handoff = getHandoff(me?.client);
    expect(handoff.payload?.data?.nameRenderer).toEqual(
      expect.objectContaining({
        __module_component_RelayServerHandoffTestModuleA_user:
          'APlainUserNameRenderer.react',
        __module_component_RelayServerHandoffTestModuleB_user:
          'BPlainUserNameRenderer.react',
        plaintext: 'Zuck',
      }),
    );
    await expect(handoff.next).resolves.toBe(null);
  });

  it('hands off @module data in an actor environment', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    const environment = new MultiActorEnvironment({
      createNetworkForActor: () =>
        Network.create(() =>
          Observable.create((sink: Sink<GraphQLResponse>) => {
            sinks.push(sink);
          }),
        ),
      operationLoader: {
        get: () => PlainNormalization,
        load: () => Promise.resolve(PlainNormalization),
      },
    }).forActor(getActorIdentifier('actor'));
    const result = serverQuery(environment, ModuleQuery, {});
    sinks[0].next(moduleResponse);
    sinks[0].complete();
    const data = await result;
    expect(getHandoff(data.me?.client).payload?.data?.nameRenderer).toEqual(
      expect.objectContaining({plaintext: 'Zuck'}),
    );
  });

  it('hands off @module data once its normalization loads, before the request ends', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    let resolveLoad: () => void = () => {};
    let loaded = false;
    const loading = new Promise<typeof PlainNormalization>(resolve => {
      resolveLoad = () => {
        loaded = true;
        resolve(PlainNormalization);
      };
    });
    const environment = new Environment({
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
    const result = serverQuery(environment, ModuleQuery, {});
    sinks[0].next({...moduleResponse, extensions: {is_final: false}});
    const data = await result;
    const handoff = getHandoff(data.me?.client);
    // The server reads the module's data once its loader has the module.
    expect(handoff.payload).toBe(null);
    resolveLoad();
    // The network stays open.
    const chunk = await handoff.next;
    expect(chunk?.payload.data?.nameRenderer).toEqual(
      expect.objectContaining({
        data: {id: 'data', text: 'Zuck'},
        plaintext: 'Zuck',
      }),
    );
  });

  it('hands off @module data once its normalization loads, when the Store already has it', async () => {
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    // The Store has the records, as another Environment normalized them.
    const seeded = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: {
        get: () => PlainNormalization,
        load: () => Promise.resolve(PlainNormalization),
      },
      store: new Store(new RecordSource()),
    });
    seeded.commitPayload(
      createOperationDescriptor(ModuleQuery, {}),
      moduleResponse.data,
    );
    let resolveLoad: () => void = () => {};
    let loaded = false;
    const loading = new Promise<typeof PlainNormalization>(resolve => {
      resolveLoad = () => {
        loaded = true;
        resolve(PlainNormalization);
      };
    });
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const environment = new Environment({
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
      store: new Store(
        RecordSource.create(seeded.getStore().getSource().toJSON()),
      ),
    });
    const result = serverQuery(environment, ModuleQuery, {});
    sinks[0].next({...moduleResponse, extensions: {is_final: false}});
    const data = await result;
    const handoff = getHandoff(data.me?.client);
    expect(handoff.payload).toBe(null);
    // Loading the module publishes no changed record; the network stays
    // open.
    resolveLoad();
    const chunk = await handoff.next;
    expect(chunk?.payload.data?.nameRenderer).toEqual(
      expect.objectContaining({
        data: {id: 'data', text: 'Zuck'},
        plaintext: 'Zuck',
      }),
    );
    sinks[0].complete();
    expect(await chunk?.next).toBe(null);
  });

  it('fails the request when a @module normalization fails to load', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    let disposed = false;
    const environment = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
          return () => {
            disposed = true;
          };
        }),
      ),
      operationLoader: {
        get: () => null,
        load: () => Promise.reject(new Error('Module failed to load')),
      },
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(environment, ModuleQuery, {});
    sinks[0].next({...moduleResponse, extensions: {is_final: false}});
    const data = await result;
    await expect(getHandoff(data.me?.client).next).rejects.toThrow(
      'Module failed to load',
    );
    expect(disposed).toBe(true);
  });

  it('hands off @module data a payload marked final carries before its normalization loads', async () => {
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    // The request ends when the network does, as in the executor, before or
    // after the module loads.
    const check = async (endBeforeLoad: boolean) => {
      let resolveLoad: () => void = () => {};
      let loaded = false;
      const loading = new Promise<typeof PlainNormalization>(resolve => {
        resolveLoad = () => {
          loaded = true;
          resolve(PlainNormalization);
        };
      });
      const sinks: Array<Sink<GraphQLResponse>> = [];
      const environment = new Environment({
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
      const result = serverQuery(environment, ModuleQuery, {});
      sinks[0].next({...moduleResponse, extensions: {is_final: true}});
      if (endBeforeLoad) {
        sinks[0].complete();
      }
      const handoff = getHandoff((await result).me?.client);
      resolveLoad();
      const chunk = await handoff.next;
      if (!endBeforeLoad) {
        sinks[0].complete();
      }
      expect(chunk?.payload.data?.nameRenderer).toEqual(
        expect.objectContaining({plaintext: 'Zuck'}),
      );
      expect(await chunk?.next).toBe(null);
    };
    await check(false);
    await check(true);
  });

  it('fails the request when a @module normalization a final payload names fails to load', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    let rejectLoad: (error: Error) => void = () => {};
    const loading = new Promise<empty>((_resolve, reject) => {
      rejectLoad = reject;
    });
    const environment = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader: {get: () => null, load: () => loading},
      store: new Store(new RecordSource()),
    });
    const result = serverQuery(environment, ModuleQuery, {});
    sinks[0].next({...moduleResponse, extensions: {is_final: true}});
    sinks[0].complete();
    const handoff = getHandoff((await result).me?.client);
    rejectLoad(new Error('Module failed to load'));
    await expect(handoff.next).rejects.toThrow('Module failed to load');
  });

  it('checks @module data with the loader that normalized it', async () => {
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    const operationLoader = {
      get: () => PlainNormalization,
      load: () => Promise.resolve(PlainNormalization),
    };
    // The module's data is missing `plaintext`; with and without the
    // loader on the Store, the root fails once the request completes.
    for (const store of [
      new Store(new RecordSource()),
      new Store(new RecordSource(), {operationLoader}),
    ]) {
      const sinks: Array<Sink<GraphQLResponse>> = [];
      const environment = new Environment({
        isServer: true,
        network: Network.create(() =>
          Observable.create((sink: Sink<GraphQLResponse>) => {
            sinks.push(sink);
          }),
        ),
        operationLoader,
        store,
      });
      const result = serverQuery(environment, ModuleQuery, {});
      const {plaintext: _plaintext, ...renderer} =
        moduleResponse.data.me.nameRenderer;
      sinks[0].next({
        data: {me: {...moduleResponse.data.me, nameRenderer: renderer}},
      });
      sinks[0].complete();
      const data = await result;
      await expect(getHandoff(data.me?.client).next).rejects.toThrow(
        'Relay: The server query completed without the data of',
      );
    }
  });

  it('rejects @module data whose module providers no providers module exports', async () => {
    const PlainNormalization = require('./__generated__/RelayServerHandoffTestPlainUserNameRenderer_name$normalization.graphql');
    // The query as the compiler emits it without Haste: the `@module`
    // selection names its modules by provider functions.
    const query = withModuleProviders(ModuleQuery, () => PlainNormalization);
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const operationLoader = {
      get: () => PlainNormalization,
      load: () => Promise.resolve(PlainNormalization),
    };
    const environment = new Environment({
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      operationLoader,
      store: new Store(new RecordSource(), {operationLoader}),
    });
    const result = serverQuery(environment, query, {});
    sinks[0].next(moduleResponse);
    sinks[0].complete();
    await expect(result).rejects.toThrow(
      'providers no generated providers module exports',
    );
  });

  it('reads only what a client fragment selects, whatever else is in the Store', async () => {
    const server = createServer();
    server.environment.commitUpdate(store => {
      for (let ii = 0; ii < 400; ii++) {
        store.create(`other:${ii}`, 'User').setValue(`other ${ii}`, 'name');
      }
    });
    const variables: RelayServerHandoffTestQuery$variables = {
      secret: false,
      size: [32],
    };
    const result = serverQuery(server.environment, Query, variables);
    server.sinks[0].next({data: {me: ME}});
    server.sinks[0].complete();
    const data = await result;
    const visits = RelayServerHandoff.visitCount;
    const handoff = getHandoff(data.me?.client);
    expect(handoff.payload?.data).toEqual({
      lastName: 'Zuckerberg',
      profilePicture: {uri: '4.jpg'},
    });
    expect(RelayServerHandoff.visitCount - visits).toBeLessThan(8);
  });

  it('sends a streamed list in work and bytes linear in its length', async () => {
    async function stream(count: number) {
      const {environment, sinks} = createServer();
      const result = serverQuery(environment, StreamQuery, {});
      sinks[0].next({
        data: {
          me: {
            __typename: 'User',
            friends: {
              edges: [
                {
                  cursor: 'c0',
                  node: {__typename: 'User', id: 'f0', name: 'f0'},
                },
              ],
            },
            id: '4',
          },
        },
        extensions: {is_final: false},
      });
      const data = await result;
      const handoff = getHandoff(data.me?.client);
      for (let ii = 1; ii < count; ii++) {
        sinks[0].next({
          data: {
            cursor: `c${ii}`,
            node: {__typename: 'User', id: `f${ii}`, name: `f${ii}`},
          },
          label: 'RelayServerHandoffTestStream_user$stream$edges',
          path: ['me', 'friends', 'edges', ii],
        });
      }
      sinks[0].complete();
      let bytes = JSON.stringify(handoff.payload).length;
      let largest = 0;
      let next: ?RelayHandoffChunk = await handoff.next;
      while (next != null) {
        const size = JSON.stringify(next.payload).length;
        bytes += size;
        largest = Math.max(largest, size);
        next = await next.next;
      }
      return {bytes, largest};
    }
    // Record fields the handoff lists; a query without server values lists none
    // to find them.
    const getFields = jest.spyOn(RelayModernRecord, 'getFields');
    let visits = RelayServerHandoff.visitCount;
    const small = await stream(50);
    const smallVisits = RelayServerHandoff.visitCount - visits;
    const smallFields = getFields.mock.calls.length;
    visits = RelayServerHandoff.visitCount;
    getFields.mockClear();
    const large = await stream(100);
    const largeVisits = RelayServerHandoff.visitCount - visits;
    const largeFields = getFields.mock.calls.length;
    getFields.mockRestore();
    expect(largeFields).toBeLessThanOrEqual(2 * smallFields + 2);
    // Each payload sends its new edge, at its index, and reads only that.
    expect(large.largest).toBeLessThan(200);
    expect(large.bytes / small.bytes).toBeLessThan(2.2);
    expect(largeVisits / smallVisits).toBeLessThan(2.2);
  });

  it('sends a streamed connection in bytes linear in its length', async () => {
    async function stream(count: number) {
      const {environment, sinks} = createServer();
      const edge = (index: number) => ({
        cursor: `c${index}`,
        node: {__typename: 'User', id: `f${index}`, name: `f${index}`},
      });
      const result = serverQuery(environment, StreamConnectionQuery, {});
      sinks[0].next({
        data: {
          me: {
            __typename: 'User',
            friends: {
              edges: [edge(0)],
              pageInfo: {endCursor: 'c0', hasNextPage: false},
            },
            id: '4',
          },
        },
        extensions: {is_final: false},
      });
      const data = await result;
      const handoff = getHandoff(data.me?.client);
      for (let ii = 1; ii < count; ii++) {
        sinks[0].next({
          data: edge(ii),
          label: 'RelayServerHandoffTestStreamConnection_user$stream$edges',
          path: ['me', 'friends', 'edges', ii],
        });
      }
      // A `@defer` payload on the connection's record makes ConnectionHandler
      // create every edge again, with the same data.
      sinks[0].next({
        data: {emailAddresses: ['zuck@example.com'], id: '4'},
        label:
          'RelayServerHandoffTestStreamConnectionQuery$defer$connectionDeferred',
        path: ['me'],
      });
      sinks[0].complete();
      let bytes = JSON.stringify(handoff.payload).length;
      let largest = 0;
      let appended = 0;
      let next: ?RelayHandoffChunk = await handoff.next;
      while (next != null) {
        const size = JSON.stringify(next.payload).length;
        bytes += size;
        largest = Math.max(largest, size);
        if (next.payload.label != null) {
          appended++;
        }
        next = await next.next;
      }
      return {appended, bytes, largest};
    }
    const small = await stream(50);
    const large = await stream(100);
    // ConnectionHandler creates every edge again for each streamed edge and
    // for the `@defer` payload, but each payload sends only the server's
    // new edge (the `@defer` is the server query's own: nothing is sent).
    expect(large.appended).toBe(99);
    expect(large.largest).toBeLessThan(200);
    expect(large.bytes / small.bytes).toBeLessThan(2.2);
  });

  it('appends a stream item only to the list it targets', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const environment = new Environment({
      // The nested lists' edges are named after their node, so that a
      // replaced item changes the list.
      getDataID: (value, typeName) => {
        const node = typeName === 'FriendsEdge' ? value.node : null;
        const nodeID =
          node != null && typeof node === 'object' ? node.id : null;
        return typeof nodeID === 'string' && nodeID.startsWith('f')
          ? `edge:${nodeID}`
          : value.id;
      },
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      store: new Store(new RecordSource()),
    });
    const user = (friends: ReadonlyArray<string>) => ({
      __typename: 'User',
      friends: {
        edges: friends.map(id => ({node: {__typename: 'User', id, name: id}})),
      },
      id: 'a',
      name: 'a',
    });
    const result = serverQuery(environment, StreamTargetQuery, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          friends: {edges: [{node: user(['f0', 'f1', 'f2'])}]},
          id: '4',
        },
      },
      extensions: {is_final: false},
    });
    const data = await result;
    const handoff = getHandoff(data.me?.client);
    // A stream item whose node is the same user, with that user's own list
    // changed in the middle and grown.
    sinks[0].next({
      data: {node: user(['f0', 'fx', 'f2', 'f3'])},
      label: 'RelayServerHandoffTestStreamTarget_user$stream$edges',
      path: ['me', 'friends', 'edges', 1],
    });
    const chunk = await handoff.next;
    // The streamed item, at its index: the user's own list is its record's,
    // wherever the user appears.
    const nested = ['f0', 'fx', 'f2', 'f3'].map(id => ({node: {id, name: id}}));
    expect(chunk?.payload).toEqual({
      data: {node: {friends: {edges: nested}, id: 'a', name: 'a'}},
      label: 'RelayServerHandoffTestStreamTarget_user$stream$edges',
      path: ['friends', 'edges', 1],
    });
  });

  it('fails the request and its handoffs when reading a root throws', async () => {
    const {environment, me, sinks} = await start();
    const handoff = getHandoff(me.deferred);
    const read = serverRead(environment, ServerFragment, me);
    // Reading the deferred field fails.
    const getValue = RelayModernRecord.getValue;
    jest
      .spyOn(RelayModernRecord, 'getValue')
      .mockImplementation((record, storageKey) => {
        if (storageKey === 'emailAddresses') {
          throw new Error('projection failed');
        }
        return getValue(record, storageKey);
      });
    sinks[0].next({
      data: {emailAddresses: ['zuck@example.com'], id: '4'},
      label: 'RelayServerHandoffTestQuery$defer$deferred',
      path: ['me'],
    });
    await expect(handoff.next).rejects.toThrow('projection failed');
    // The request was cancelled: later payloads are ignored.
    expect(sinks[0].closed).toBe(true);
    await read;
  });
});
