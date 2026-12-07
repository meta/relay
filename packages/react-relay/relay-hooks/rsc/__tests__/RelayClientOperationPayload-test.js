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

import type {ClientOperationChunk} from '../executeClientOperation';
import type {GraphQLResponse} from 'relay-runtime';

const {deliverClientOperation} = require('../RelayClientOperationPayload');
const React = require('react');

function chain(
  payloads: ReadonlyArray<GraphQLResponse>,
): Promise<?ClientOperationChunk> {
  return payloads.reduceRight(
    (next: Promise<?ClientOperationChunk>, payload) =>
      Promise.resolve({next, payload}),
    Promise.resolve(null),
  );
}

async function flush(): Promise<void> {
  for (let ii = 0; ii < 10; ii++) {
    await Promise.resolve();
  }
}

it('delivers each payload and the completion in order', async () => {
  const events: Array<unknown> = [];
  deliverClientOperation(
    chain([
      {data: {me: {card: <span />}}},
      {data: {id: '4'}, label: 'L', path: ['me']},
    ]),
    {
      complete: () => {
        events.push('complete');
      },
      error: error => {
        throw error;
      },
      next: payload => {
        events.push(Array.isArray(payload) ? null : (payload.label ?? null));
      },
    },
  );
  await flush();
  expect(events).toEqual([null, 'L', 'complete']);
});
