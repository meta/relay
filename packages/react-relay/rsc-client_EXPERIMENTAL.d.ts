/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {ClientOperationChunk, PreloadedQueryRef} from './rsc_EXPERIMENTAL';
import {GraphQLResponse, GraphQLTaggedNode, IEnvironment, OperationType} from 'relay-runtime';

// RSC field values in streamed lists (`@stream`, connections): render each
// value inside its own `<Suspense>`, so that rows reveal as their values
// arrive. Data that arrives once a list is on screen is published in a
// transition, so without one, rows that arrive while an earlier row's value is
// still on its way reveal together when it arrives.

export function useQueryFromServer<T extends OperationType>(
    query: GraphQLTaggedNode,
    queryRef: PreloadedQueryRef<T['variables'], T['response']>,
    options?: { staleThresholdMs?: number },
): T['response'];

/**
 * What `installRelayHandoff` takes for an Environment.
 */
export interface RelayHandoffOptions {
    /**
     * The host's part of the handoff, a hook that Relay calls on every render
     * of a reader of the Environment. It returns a function that renders again
     * from the server the response a handed-off reference came from (the page,
     * or the Cell when the host has them), as Next.js's `router.refresh()`
     * does, and may return a promise that settles once that rendering is done.
     *
     * Relay calls it when the Store can no longer resolve a handed-off root a
     * reader renders: the response it came from (e.g. a cached page) is no
     * longer valid. It calls it once per root, after the render, and suspends
     * the root's readers until the host's new rendering replaces them, or
     * until the promise settles: a reader rendered after that reads what the
     * Store has, and a rejection is thrown to the root's readers until the
     * host renders the response again. It does not call it while rendering on
     * the server (`environment.isServer()`).
     *
     * A host should return a promise, so that a failed rendering reaches the
     * reader; without one, its new rendering must replace the reader.
     */
    useRefresh(): () => void | PromiseLike<unknown>;
}

/**
 * Makes `useFragment` read, from `environment`, the fragment references that
 * server components hand client components, with the host's part given in
 * `options`. Call it once per Environment, before a fragment is first read
 * from it; it throws otherwise.
 */
export function installRelayHandoff(environment: IEnvironment, options: RelayHandoffOptions): void;

/**
 * Prepares a decoded client-rooted operation payload's data for the client's
 * normalizer. A host that delivers payloads itself follows the contract of
 * `deliverClientOperation`: each payload, and the completion or error, in a
 * transition. A payload's RSC values may still be on their way, and outside a
 * transition a reader that renders one would suspend its nearest Suspense
 * boundary over revealed content.
 */
export function wrapRscNodes(data: unknown): unknown;

/**
 * Delivers a client-rooted operation's payload chain (the `head` its Flight
 * response decodes to) to the client's network `sink`, in order, each payload
 * and the completion or error in a transition, so that React keeps revealed
 * content while new Suspense boundaries show their fallbacks.
 *
 * - A pending RSC value holds back the reader's later streamed updates until
 *   it resolves (with no timeout; an abort or error ends the operation).
 * - The completion commits with the last payload's data (e.g. `isLoadingNext`
 *   with the last items) when it arrives in the same event as that payload;
 *   hosts should deliver it so when they can. In a later event it is a
 *   separate transition and can commit first.
 * - The Environment's `scheduler`, if any, must run tasks synchronously, so
 *   that the Store notifies readers within the transition.
 *
 * Returns a function that stops delivering.
 */
export function deliverClientOperation(
    head: Promise<ClientOperationChunk | null>,
    sink: {
        next(payload: GraphQLResponse): void;
        error(error: Error): void;
        complete(): void;
    },
): () => void;

export { PreloadedQueryRef };
