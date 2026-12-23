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

import type {
  CommitMutationConfig,
  DeclarativeMutationConfig,
  Disposable,
  IEnvironment,
  Mutation,
  MutationParameters,
  PayloadError,
  SelectorStoreUpdater,
  UploadableMap,
  Variables,
} from 'relay-runtime';

const useRelayEnvironment = require('./useRelayEnvironment');
const React = require('react');
const {commitMutation: defaultCommitMutation} = require('relay-runtime');

const {useState, useEffect, useRef, useCallback} = React;

export type UseMutationConfig<TMutation extends MutationParameters> = {
  configs?: Array<DeclarativeMutationConfig>,
  onError?: ?(error: Error) => void,
  onCompleted?: ?(
    response: TMutation['response'],
    errors: ?Array<PayloadError>,
  ) => void,
  onNext?: ?() => void,
  onUnsubscribe?: ?() => void,
  optimisticResponse?: {
    readonly rawResponse?: {...},
    ...TMutation,
    ...
  }['rawResponse'],
  optimisticUpdater?: ?SelectorStoreUpdater<TMutation['response']>,
  updater?: ?SelectorStoreUpdater<TMutation['response']>,
  uploadables?: UploadableMap,
  variables: TMutation['variables'],
};

type UseMutationConfigInternal<TVariables, TData, TRawResponse> = {
  configs?: Array<DeclarativeMutationConfig>,
  onError?: ?(error: Error) => void,
  onCompleted?: ?(response: TData, errors: ?Array<PayloadError>) => void,
  onNext?: ?() => void,
  onUnsubscribe?: ?() => void,
  optimisticResponse?: TRawResponse,
  optimisticUpdater?: ?SelectorStoreUpdater<TData>,
  updater?: ?SelectorStoreUpdater<TData>,
  uploadables?: UploadableMap,
  variables: TVariables,
};

hook useMutation<TVariables extends Variables, TData, TRawResponse = {...}>(
  mutation: Mutation<TVariables, TData, TRawResponse>,
  commitMutationFn?: (
    environment: IEnvironment,
    config: CommitMutationConfig<TVariables, TData, TRawResponse>,
  ) => Disposable = defaultCommitMutation,
): [
  (v: UseMutationConfigInternal<TVariables, TData, TRawResponse>) => Disposable,
  boolean,
] {
  const environment = useRelayEnvironment();
  const environmentRef = useRef(environment);
  const mutationRef = useRef(mutation);
  const inFlightMutationsRef = useRef(new Set<symbol>());
  const [isMutationInFlight, setMutationInFlight] = useState(false);

  const cleanup = useCallback((mutationToken: symbol) => {
    if (inFlightMutationsRef.current.delete(mutationToken)) {
      setMutationInFlight(inFlightMutationsRef.current.size > 0);
    }
  }, []);

  useEffect(() => {
    if (
      environmentRef.current !== environment ||
      mutationRef.current !== mutation
    ) {
      inFlightMutationsRef.current = new Set();
      setMutationInFlight(false);
      environmentRef.current = environment;
      mutationRef.current = mutation;
    }
  }, [environment, mutation]);

  const commit = useCallback(
    (config: UseMutationConfigInternal<TVariables, TData, TRawResponse>) => {
      const mutationToken = Symbol();
      inFlightMutationsRef.current.add(mutationToken);
      setMutationInFlight(true);
      try {
        return commitMutationFn(environment, {
          ...config,
          mutation,
          onCompleted: (response: TData, errors: ?Array<PayloadError>) => {
            cleanup(mutationToken);
            config.onCompleted?.(response, errors);
          },
          onError: (error: Error) => {
            cleanup(mutationToken);
            config.onError?.(error);
          },
          onUnsubscribe: () => {
            cleanup(mutationToken);
            config.onUnsubscribe?.();
          },
          onNext: () => {
            config.onNext?.();
          },
        });
      } catch (error) {
        cleanup(mutationToken);
        throw error;
      }
    },
    [cleanup, commitMutationFn, environment, mutation],
  );

  return [commit, isMutationInFlight];
}

module.exports = useMutation;
