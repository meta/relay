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

import type {ClientOperationChunk} from './relay-hooks/rsc/executeClientOperation';
import type {PreloadedQueryRef} from './relay-hooks/rsc/serverPreloadQuery';
import type {ServerQueryOptions} from './relay-hooks/rsc/serverQuery';
import type {
  EnvironmentConfig,
  Fragment,
  FragmentType,
  GraphQLTaggedNode,
  IEnvironment,
  Query,
  ServerQuery,
  Variables,
} from 'relay-runtime';
import type {HandlerProvider} from 'relay-runtime/handlers/RelayDefaultHandlerProvider';

const {
  createRscHandlerProvider,
} = require('./relay-hooks/rsc/RelayRscFieldHandler');
const serverFetchQueryImpl = require('./relay-hooks/rsc/serverFetchQuery');
const serverPreloadQueryImpl = require('./relay-hooks/rsc/serverPreloadQuery');
const serverQueryImpl = require('./relay-hooks/rsc/serverQuery');
const serverReadFragmentImpl = require('./relay-hooks/rsc/serverReadFragment');
const {
  useServerFragment: useServerFragmentImpl,
} = require('./relay-hooks/rsc/useServerFragment');
const invariant = require('invariant');
const React = require('react');
const {Environment, RecordSource, Store} = require('relay-runtime');

export type {ClientOperationChunk, PreloadedQueryRef, ServerQueryOptions};

// What `createServerEnvironment` passes the function that creates a request's
// Environment: its `handlerProvider` answers the `rsc` handle of RSC fields
// and server values, and defers every other handle to Relay's default.
export type ServerEnvironmentConfig = {
  readonly handlerProvider: HandlerProvider,
};

// The config of the Environment `createServerEnvironment` creates for each
// request (with a new Store). The `rsc` handle of RSC fields is answered
// first; its `handlerProvider`, if any, answers every other handle.
export type ServerEnvironmentOptions = Omit<
  EnvironmentConfig,
  'isServer' | 'store',
>;

type HasSpread<TFragmentType> = {readonly $fragmentSpreads: TFragmentType, ...};

export type ServerEnvironment = {
  // Executes a client-rooted operation (the `$serverRequest` the compiler
  // emits beside a client operation that reaches an RSC field or server
  // value) in this request's server environment. The chain's payloads are
  // what the client normalizes; `signal` cancels it.
  readonly executeClientOperation: (
    serverRequest: GraphQLTaggedNode,
    clientRequest: GraphQLTaggedNode,
    variables: Variables,
    options?: ServerQueryOptions,
  ) => Promise<?ClientOperationChunk>,
  readonly getEnvironment: () => IEnvironment,
  readonly serverFetchQuery: <TVariables extends Variables, TData>(
    query: Query<TVariables, TData>,
    variables: TVariables,
  ) => Promise<TData>,
  readonly serverPreloadQuery: <TVariables extends Variables, TData>(
    query: Query<TVariables, TData>,
    variables: TVariables,
  ) => PreloadedQueryRef<TVariables, TData>,
  readonly serverQuery: <TVariables extends Variables, TData>(
    query: ServerQuery<TVariables, TData>,
    variables: TVariables,
    options?: ServerQueryOptions,
  ) => Promise<TData>,
  readonly serverReadFragment: <TFragmentType extends FragmentType, TData>(
    fragment: Fragment<TFragmentType, TData>,
    fragmentRef: | HasSpread<TFragmentType>
    | ReadonlyArray<HasSpread<TFragmentType>>,
  ) => Promise<TData>,
  readonly useServerFragment: hook <TFragmentType extends FragmentType, TData>(
    fragment: Fragment<TFragmentType, TData>,
    fragmentRef:
      HasSpread<TFragmentType> | ReadonlyArray<HasSpread<TFragmentType>>,
  ) => TData,
};

function createServerEnvironment(
  create:
    | ServerEnvironmentOptions
    | ((config: ServerEnvironmentConfig) => IEnvironment),
): ServerEnvironment {
  // $FlowFixMe[missing-export] React.cache is available in React 19+
  const cache = React.cache;
  invariant(typeof cache === 'function', 'Relay RSC APIs require React 19+');
  const getEnvironment = cache(() => {
    let environment: IEnvironment;
    if (typeof create !== 'function') {
      const rsc = createRscHandlerProvider(create.handlerProvider);
      environment = new Environment({
        ...create,
        handlerProvider: rsc.handlerProvider,
        isServer: true,
        store: new Store(new RecordSource()),
      });
      rsc.bind(environment);
    } else {
      const rsc = createRscHandlerProvider();
      // Bound only if the function reads its config: one that ignores it
      // creates an Environment without the `rsc` handler, and an operation
      // with RSC fields then fails before its request.
      let read = false;
      const config: {...ServerEnvironmentConfig} = {
        handlerProvider: rsc.handlerProvider,
      };
      Object.defineProperty(config, 'handlerProvider', {
        enumerable: true,
        get() {
          read = true;
          return rsc.handlerProvider;
        },
      });
      environment = create(config);
      if (read) {
        rsc.bind(environment);
      }
    }
    // The Environment serves one request, so its Store keeps every record
    // until the request is over: it never collects garbage.
    environment.getStore().holdGC();
    return environment;
  });

  function executeClientOperation(
    serverRequest: GraphQLTaggedNode,
    clientRequest: GraphQLTaggedNode,
    variables: Variables,
    options?: ServerQueryOptions,
  ): Promise<?ClientOperationChunk> {
    // Loaded on first use: server-first callers never load the kernel.
    const {
      executeClientOperation: executeClientOperationImpl,
    } = require('./relay-hooks/rsc/executeClientOperation');
    return executeClientOperationImpl(
      getEnvironment(),
      serverRequest,
      clientRequest,
      variables,
      options,
    );
  }

  async function serverFetchQuery<TVariables extends Variables, TData>(
    query: Query<TVariables, TData>,
    variables: TVariables,
  ): Promise<TData> {
    return serverFetchQueryImpl(getEnvironment(), query, variables);
  }

  function serverPreloadQuery<TVariables extends Variables, TData>(
    query: Query<TVariables, TData>,
    variables: TVariables,
  ): PreloadedQueryRef<TVariables, TData> {
    return serverPreloadQueryImpl(getEnvironment(), query, variables);
  }

  async function serverReadFragment<TFragmentType extends FragmentType, TData>(
    fragment: Fragment<TFragmentType, TData>,
    fragmentRef:
      HasSpread<TFragmentType> | ReadonlyArray<HasSpread<TFragmentType>>,
  ): Promise<TData> {
    return serverReadFragmentImpl(getEnvironment(), fragment, fragmentRef);
  }

  function serverQuery<TVariables extends Variables, TData>(
    query: ServerQuery<TVariables, TData>,
    variables: TVariables,
    options?: ServerQueryOptions,
  ): Promise<TData> {
    return serverQueryImpl(getEnvironment(), query, variables, options);
  }

  hook useServerFragment<TFragmentType extends FragmentType, TData>(
    fragment: Fragment<TFragmentType, TData>,
    fragmentRef:
      HasSpread<TFragmentType> | ReadonlyArray<HasSpread<TFragmentType>>,
  ): TData {
    return useServerFragmentImpl(getEnvironment(), fragment, fragmentRef);
  }

  return {
    executeClientOperation,
    getEnvironment,
    serverFetchQuery,
    serverPreloadQuery,
    serverQuery,
    serverReadFragment,
    useServerFragment,
  };
}

module.exports = {createServerEnvironment};
