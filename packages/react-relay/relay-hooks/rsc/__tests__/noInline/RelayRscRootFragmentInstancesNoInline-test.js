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

// Two selections of one Relay RSC field on one parent bind different root
// fragment arguments. The server operation reads an instance of the root
// fragment for each, so the two never share a response key, and each value's
// root fragment reads its own selection's data. Every fragment may be
// `@no_inline` in this project.

import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {createRscHandlerProvider} = require('../../RelayRscFieldHandler');
const serverQuery = require('../../serverQuery');
const Panel = require('./__generated__/RelayRscRootFragmentInstancesNoInlineTestPanel_user.graphql');
const {
  Environment,
  Network,
  Observable,
  RecordSource,
  Store,
  getFragment,
  getSelector,
  graphql,
} = require('relay-runtime');

const Query = graphql`
  query RelayRscRootFragmentInstancesNoInlineTestQuery @server {
    me {
      small: rootFragmentInstancesNoInlinePanel(size: [32])
      large: rootFragmentInstancesNoInlinePanel(size: [128])
    }
  }
`;

function createServer() {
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
  return {environment, sinks};
}

function at(value: unknown, ...keys: ReadonlyArray<string>): unknown {
  return keys.reduce(
    (object: unknown, key) =>
      object != null && typeof object === 'object' ? object[key] : undefined,
    value,
  );
}

// What `fragment` reads in the server Store for the fragment reference `ref`,
// as the server component or client component that reads it does.
function read(
  environment: Environment,
  fragment: Parameters<typeof getFragment>[0],
  ref: unknown,
): unknown {
  const selector = getSelector(getFragment(fragment), ref);
  return selector?.kind === 'SingularReaderSelector'
    ? environment.lookup(selector).data
    : undefined;
}

describe('two selections of an RSC field with different arguments', () => {
  it("reads each selection's own root fragment data", async () => {
    const {environment, sinks} = createServer();
    const result = serverQuery(environment, Query, {});
    // As the server answers the query text: each instance's picture under
    // its own alias.
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          name: 'Ada',
          picture_rsc3bc7d921: {uri: 'pic@128'},
          picture_rsc4403c4e9: {uri: 'pic@32'},
        },
      },
    });
    sinks[0].complete();
    const data = await result;
    const picture = (panel: unknown) =>
      at(
        read(environment, Panel, at(panel, 'props', 'user')),
        'picture',
        'uri',
      );
    expect(picture(data.me?.small)).toBe('pic@32');
    expect(picture(data.me?.large)).toBe('pic@128');
  });
});
