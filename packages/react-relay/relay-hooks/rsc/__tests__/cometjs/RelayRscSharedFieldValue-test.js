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

// Two client fragments a server query hands off select one Relay RSC field
// on one record. Each is its own handoff root; both hand off one element for
// the field, so the server renders it once.

import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {getRelayHandoff} = require('../../RelayHandoff');
const {createRscHandlerProvider} = require('../../RelayRscFieldHandler');
const serverQuery = require('../../serverQuery');
const {
  Environment,
  Network,
  Observable,
  RecordSource,
  Store,
  graphql,
} = require('relay-runtime');

const Query = graphql`
  query RelayRscSharedFieldValueTestQuery @server {
    me {
      ...RelayRscSharedFieldValueTestFirst_user @alias(as: "first")
      ...RelayRscSharedFieldValueTestSecond_user @alias(as: "second")
    }
  }
`;

graphql`
  fragment RelayRscSharedFieldValueTestFirst_user on User {
    rootFragmentInstancesBadge(size: [32])
  }
`;

graphql`
  fragment RelayRscSharedFieldValueTestSecond_user on User {
    rootFragmentInstancesBadge(size: [32])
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

// The RSC field's value in the first payload the root `ref` hands off, which
// waits for the field's component module.
async function handedOffBadge(ref: unknown): Promise<unknown> {
  const handoff = getRelayHandoff(ref);
  const payload = handoff?.payload ?? (await handoff?.next)?.payload;
  return payload?.data?.rootFragmentInstancesBadge;
}

it('hands off one element for an RSC field that two roots read on one record', async () => {
  const {environment, sinks} = createServer();
  const result = serverQuery(environment, Query, {});
  sinks[0].next({
    data: {
      me: {
        __typename: 'User',
        id: '4',
        profilePicture_rsc3127a5b0: {uri: 'pic@32'},
      },
    },
  });
  sinks[0].complete();
  const data = await result;
  const first = await handedOffBadge(data.me?.first);
  expect(first).toEqual(expect.objectContaining({props: expect.anything()}));
  expect(await handedOffBadge(data.me?.second)).toBe(first);
});
