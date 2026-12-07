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

// The `rsc` handle of RSC fields needs no app configuration: the server
// entry adds its handler to the Environment it creates.

import type {RelayRscServerEnvironmentTestQuery$variables} from './__generated__/RelayRscServerEnvironmentTestQuery.graphql';
import type {IEnvironment} from 'relay-runtime';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {createServerEnvironment} = require('../../../../rsc_EXPERIMENTAL');
const React = require('react');
const {
  Environment,
  Network,
  Observable,
  Record: RelayModernRecord,
  RecordSource,
  Store,
  graphql,
} = require('relay-runtime');

const variables: RelayRscServerEnvironmentTestQuery$variables = {scale: [5]};

const Query = graphql`
  query RelayRscServerEnvironmentTestQuery($scale: [Int]) @server {
    me {
      panel: rootVariablesProvidedPanel
    }
  }
`;

function createNetwork(sinks: Array<Sink<GraphQLResponse>>) {
  return Network.create(() =>
    Observable.create((sink: Sink<GraphQLResponse>) => {
      sinks.push(sink);
    }),
  );
}

// A copy of the query whose RSC field's module rejects with a string.
declare function withRejectingModule<T>(query: T): T;
function withRejectingModule(query: unknown): unknown {
  const copy = (value: unknown): {[key: string]: unknown} =>
    value != null && typeof value === 'object' ? {...value} : {};
  const request = copy(query);
  const serverHandoff = copy(request.serverHandoff);
  const fields = Array.isArray(serverHandoff.rsc) ? serverHandoff.rsc : [];
  serverHandoff.rsc = fields.map(field => ({
    ...copy(field),
    componentModuleProvider: () => Promise.reject('not an Error'),
    renderID: 'rejecting',
  }));
  request.serverHandoff = serverHandoff;
  return request;
}

describe('createServerEnvironment', () => {
  it('handles RSC fields in an Environment created from its config, with no handlerProvider', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const {serverQuery} = createServerEnvironment({
      network: createNetwork(sinks),
    });
    const result = serverQuery(Query, variables);
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          global: {uri: 'pic@5'},
          id: '4',
          local: {uri: 'pic@3'},
        },
      },
    });
    sinks[0].complete();
    const data = await result;
    expect(React.isValidElement(data.me?.panel)).toBe(true);
  });

  it('writes a module rejection that is not an Error as a field error', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    let environment: ?IEnvironment = null;
    const {serverQuery} = createServerEnvironment(config => {
      const created = new Environment({
        ...config,
        isServer: true,
        network: createNetwork(sinks),
        store: new Store(new RecordSource()),
      });
      environment = created;
      return created;
    });
    const result = serverQuery(withRejectingModule(Query), variables);
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          global: {uri: 'pic@5'},
          id: '4',
          local: {uri: 'pic@3'},
        },
      },
    });
    sinks[0].complete();
    expect(React.isValidElement((await result).me?.panel)).toBe(true);
    for (let ii = 0; ii < 10; ii++) {
      await Promise.resolve();
    }
    const record = environment?.getStore().getSource().get('4');
    if (record == null) {
      throw new Error('Expected the user record.');
    }
    const [key] = RelayModernRecord.getFields(record).filter(field =>
      field.startsWith('rsc$'),
    );
    expect(RelayModernRecord.getValue(record, key)).toBe(null);
    expect(RelayModernRecord.getErrors(record, key)).toEqual([
      {message: 'not an Error', path: ['panel']},
    ]);
  });

  it('rejects an Environment from a factory that ignores its config before the request', async () => {
    const sinks: Array<Sink<GraphQLResponse>> = [];
    const {serverQuery} = createServerEnvironment(
      () =>
        new Environment({
          isServer: true,
          network: createNetwork(sinks),
          store: new Store(new RecordSource()),
        }),
    );
    const result = serverQuery(Query, variables);
    expect(sinks).toHaveLength(0);
    await expect(result).rejects.toThrow(
      'A factory that ignores its config creates an Environment without the handler.',
    );
  });
});
