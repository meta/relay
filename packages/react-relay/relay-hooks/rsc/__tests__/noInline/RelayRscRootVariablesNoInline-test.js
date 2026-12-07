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

// A Relay RSC field's root fragment declares a variable named like the root
// variable `$scale`, which a client fragment it hands off reads. On the
// server, the root fragment's own variable must not shadow the root variable.
// This project enables `no_inline` for every fragment, so the handed-off
// fragment is normalized through its `@no_inline` operation (see
// cometjs/RelayRscRootVariables-test for the split operation apps use).

import type {RelayRscRootVariablesNoInlineTestArgumentQuery$variables} from './__generated__/RelayRscRootVariablesNoInlineTestArgumentQuery.graphql';
import type {RelayRscRootVariablesNoInlineTestProvidedQuery$variables} from './__generated__/RelayRscRootVariablesNoInlineTestProvidedQuery.graphql';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {createRscHandlerProvider} = require('../../RelayRscFieldHandler');
const serverQuery = require('../../serverQuery');
const ArgumentCard = require('./__generated__/RelayRscRootVariablesNoInlineTestArgumentCard_user.graphql');
const ArgumentPanel = require('./__generated__/RelayRscRootVariablesNoInlineTestArgumentPanel_user.graphql');
const ProvidedCard = require('./__generated__/RelayRscRootVariablesNoInlineTestProvidedCard_user.graphql');
const ProvidedPanel = require('./__generated__/RelayRscRootVariablesNoInlineTestProvidedPanel_user.graphql');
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

const ArgumentQuery = graphql`
  query RelayRscRootVariablesNoInlineTestArgumentQuery($scale: [Int]) @server {
    me {
      panel: rootVariablesNoInlineArgumentPanel(scale: [2])
    }
  }
`;

const ProvidedQuery = graphql`
  query RelayRscRootVariablesNoInlineTestProvidedQuery($scale: [Int]) @server {
    me {
      panel: rootVariablesNoInlineProvidedPanel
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

// The `uri` of the picture the RSC field's root fragment reads (`local`), and
// of the picture the client fragment it hands off reads (`global`).
function pictures(
  environment: Environment,
  panel: unknown,
  rootFragment: Parameters<typeof getFragment>[0],
  clientFragment: Parameters<typeof getFragment>[0],
): {local: unknown, global: unknown} {
  const root = read(environment, rootFragment, at(panel, 'props', 'user'));
  const card = read(environment, clientFragment, at(root, 'card'));
  return {global: at(card, 'global', 'uri'), local: at(root, 'local', 'uri')};
}

describe('a Relay RSC root fragment variable named like a root variable', () => {
  it('keeps a root fragment argument apart from the root variable', async () => {
    const {environment, sinks} = createServer();
    const variables: RelayRscRootVariablesNoInlineTestArgumentQuery$variables =
      {scale: [5]};
    const result = serverQuery(environment, ArgumentQuery, variables);
    // As the server answers the query text: `local` with the root fragment's
    // argument (aliased in the root fragment's instance), `global` with the
    // root variable.
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          global: {uri: 'pic@5'},
          id: '4',
          local_rsc1362b01d: {uri: 'pic@2'},
        },
      },
    });
    sinks[0].complete();
    const data = await result;
    expect(
      pictures(environment, data.me?.panel, ArgumentPanel, ArgumentCard),
    ).toEqual({
      global: 'pic@5',
      local: 'pic@2',
    });
  });

  it('keeps a root fragment provided variable apart from the root variable', async () => {
    const {environment, sinks} = createServer();
    const variables: RelayRscRootVariablesNoInlineTestProvidedQuery$variables =
      {scale: [5]};
    const result = serverQuery(environment, ProvidedQuery, variables);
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
    expect(
      pictures(environment, data.me?.panel, ProvidedPanel, ProvidedCard),
    ).toEqual({
      global: 'pic@5',
      local: 'pic@3',
    });
  });
});
