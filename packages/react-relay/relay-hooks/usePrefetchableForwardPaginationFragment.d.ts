/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {KeyType, KeyTypeData, RefetchFnDynamic} from '../ReactRelayTypes';
import {GraphQLTaggedNode, OperationType, VariablesOf} from 'relay-runtime';

// Unlike the `loadNext` of `usePaginationFragment`, this one returns nothing: the
// request may be served from the buffer, so there is no disposable to hand out.
type PrefetchableLoadMoreFn<TQuery extends OperationType> = (
    count: number,
    options?: {
        onComplete?: ((error: Error | null) => void) | undefined;
        UNSTABLE_extraVariables?: Partial<VariablesOf<TQuery>> | undefined;
    },
) => void;

export interface usePrefetchableForwardPaginationFragmentHookType<
    TQuery extends OperationType,
    TKey extends KeyType | null | undefined,
    TFragmentData,
    TEdgeData,
> {
    data: TFragmentData;
    loadNext: PrefetchableLoadMoreFn<TQuery>;
    hasNext: boolean;
    isLoadingNext: boolean;
    refetch: RefetchFnDynamic<TQuery, TKey>;
    edges: TEdgeData;
}

export type GetExtraVariablesFn<TQuery extends OperationType, TFragmentData, TEdgeData> = (args: {
    hasNext: boolean;
    data: TFragmentData;
    getServerEdges: () => TEdgeData;
}) => Partial<VariablesOf<TQuery>>;

export interface PrefetchingLoadMoreOptions<TQuery extends OperationType, TFragmentData, TEdgeData> {
    UNSTABLE_extraVariables?:
        | Partial<VariablesOf<TQuery>>
        | GetExtraVariablesFn<TQuery, TFragmentData, TEdgeData>
        | undefined;
    onComplete?: ((error: Error | null) => void) | undefined;
}

export function usePrefetchableForwardPaginationFragment<
    TQuery extends OperationType,
    TKey extends KeyType,
    TEdgeData,
>(
    fragmentInput: GraphQLTaggedNode,
    parentFragmentRef: TKey,
    bufferSize: number,
    initialSize?: number | null | undefined,
    prefetchingLoadMoreOptions?: PrefetchingLoadMoreOptions<TQuery, KeyTypeData<TKey>, TEdgeData>,
    minimalFetchSize?: number,
    disablePrefetching?: boolean,
    maxFetchSize?: number | null | undefined,
): usePrefetchableForwardPaginationFragmentHookType<TQuery, TKey, KeyTypeData<TKey>, TEdgeData>;
export function usePrefetchableForwardPaginationFragment<
    TQuery extends OperationType,
    TKey extends KeyType,
    TEdgeData,
>(
    fragmentInput: GraphQLTaggedNode,
    parentFragmentRef: TKey | null | undefined,
    bufferSize: number,
    initialSize?: number | null | undefined,
    prefetchingLoadMoreOptions?: PrefetchingLoadMoreOptions<
        TQuery,
        KeyTypeData<TKey> | null | undefined,
        TEdgeData
    >,
    minimalFetchSize?: number,
    disablePrefetching?: boolean,
    maxFetchSize?: number | null | undefined,
): usePrefetchableForwardPaginationFragmentHookType<TQuery, TKey | null, KeyTypeData<TKey> | null | undefined, TEdgeData>;
