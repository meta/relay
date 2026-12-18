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

// The client half of a client-rooted operation.

import type {
  ClientOperationChunk,
  ClientOperationPayload,
} from './executeClientOperation';
import type {RelayHandoffPayload} from './RelayHandoff';
import type {GraphQLResponse, GraphQLSingularResponse} from 'relay-runtime';

const {RelayRscLeaf} = require('./RelayHandoff');
const React = require('react');

// Raw GraphQL JSON holds no React nodes, so every one in a decoded payload is
// an RSC field value.
function wrapRscNodes(value: unknown): unknown {
  if (value == null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(wrapRscNodes);
  }
  if (typeof value.$$typeof === 'symbol') {
    return new RelayRscLeaf(value);
  }
  const copy: {[key: string]: unknown} = {};
  Object.keys(value).forEach(key => {
    copy[key] = wrapRscNodes(value[key]);
  });
  return copy;
}

// A payload as the client's executor reads it: each React node in its data is
// an RSC field's value. A handed-off payload so wrapped is a GraphQL response.
declare function wrapPayload(
  payload: GraphQLSingularResponse,
): GraphQLSingularResponse;
declare function wrapPayload(payload: RelayHandoffPayload): GraphQLResponse;
function wrapPayload(payload: {readonly data?: unknown, ...}): unknown {
  return payload.data == null
    ? payload
    : {...payload, data: wrapRscNodes(payload.data)};
}

/**
 * Delivers a client-rooted operation's payload chain, decoded from its Flight
 * response, to the client's network `sink`, in order. Each payload, and the
 * completion or error, is delivered in a transition: its RSC field values may
 * still be on their way, and React keeps what is already revealed while new
 * Suspense boundaries show their fallbacks. A pending value holds back the
 * reader's later streamed updates until it resolves (with no timeout; an
 * abort or error ends the operation as usual). The Environment's `scheduler`,
 * if any, must run tasks synchronously, so that the Store notifies readers
 * within the transition. Returns a function that stops delivering.
 */
function deliverClientOperation(
  head: Promise<?ClientOperationChunk>,
  sink: {
    readonly next: (payload: ClientOperationPayload) => void,
    readonly error: (error: Error) => void,
    readonly complete: () => void,
    ...
  },
): () => void {
  let active = true;
  const follow = (link: Promise<?ClientOperationChunk>) => {
    link.then(
      chunk => {
        if (!active) {
          return;
        }
        if (chunk == null) {
          // Also in a transition. In the same event as the last payload, it
          // joins that payload's transition, and what it updates (e.g.
          // `isLoadingNext`) commits with the payload's data. In a later
          // event it is a separate transition, which can commit first while
          // the payload waits for a pending RSC value.
          React.startTransition(() => sink.complete());
          return;
        }
        const received = chunk.payload;
        const payload: ClientOperationPayload = Array.isArray(received)
          ? // $FlowFixMe[incompatible-type]
            received.map(wrapPayload)
          : wrapPayload(received);
        React.startTransition(() => sink.next(payload));
        follow(chunk.next);
      },
      (error: unknown) => {
        if (active) {
          React.startTransition(() =>
            sink.error(
              error instanceof Error ? error : new Error(String(error)),
            ),
          );
        }
      },
    );
  };
  follow(head);
  return () => {
    active = false;
  };
}

module.exports = {deliverClientOperation, wrapPayload, wrapRscNodes};
