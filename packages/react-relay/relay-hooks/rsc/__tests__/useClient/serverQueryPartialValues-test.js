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

import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {createRscHandlerProvider} = require('../../RelayRscFieldHandler');
const serverQuery = require('../../serverQuery');
const {readServerFragment} = require('../../useServerFragment');
const {closeGate} = require('./RelayServerValuesTestResolvers');
const {
  Environment,
  Network,
  Observable,
  RecordSource,
  Store,
  graphql,
} = require('relay-runtime');

const SpreadQuery = graphql`
  query serverQueryPartialValuesTestSpreadQuery @server {
    ...serverQueryPartialValuesTest_query
  }
`;

const ValueFragment = graphql`
  fragment serverQueryPartialValuesTest_query on Query @server {
    me {
      value: serverValuesTestAsync
    }
  }
`;

async function flush(): Promise<void> {
  for (let ii = 0; ii < 50; ii++) {
    await Promise.resolve();
  }
}

describe('serverQuery with partial availability and server values', () => {
  it('resolves a query that only spreads a fragment reading a server value at once; the fragment waits for the value', async () => {
    const open = closeGate();
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const rsc = createRscHandlerProvider();
    const environment = new Environment({
      handlerProvider: rsc.handlerProvider,
      isServer: true,
      network: Network.create(() =>
        Observable.create((sink: Sink<GraphQLResponse>) => {
          sinks.push(sink);
        }),
      ),
      store: new Store(new RecordSource()),
    });
    rsc.bind(environment);

    let data = null;
    void serverQuery(environment, SpreadQuery, {}).then(value => {
      data = value;
    });
    await flush();
    if (data == null) {
      throw new Error('Expected the query to resolve before its response.');
    }
    const query = data;
    // Read as `use()` in a Server Component does: a read that throws a
    // pending server value's promise is read again once it settles.
    const read = async (): Promise<unknown> => {
      for (;;) {
        try {
          return await new Promise((resolve, reject) =>
            readServerFragment(environment, ValueFragment, query).then(
              resolve,
              reject,
            ),
          );
        } catch (error) {
          if (typeof error?.then !== 'function') {
            throw error;
          }
          await error;
        }
      }
    };
    let value = null;
    void read().then(result => {
      value = result;
    });
    sinks[0].next({data: {me: {__typename: 'User', id: '4', name: 'Ada'}}});
    sinks[0].complete();
    await flush();
    expect(value).toBe(null);

    open();
    await flush();
    expect(value).toEqual({me: {value: 'late Ada'}});
  });
});
