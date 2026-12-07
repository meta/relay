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

// Without module providers for `@module` (Haste, or providers only for
// Resolvers, as in this project), a record names its `@module` operation by
// string. The handoff names, in its place, the fragment's client-safe
// normalization (`$handoffNormalization`), which the client loads by that
// name.

import type {RelayRscStringModulesTest_user$key} from './__generated__/RelayRscStringModulesTest_user.graphql';
import type {RelayRscStringModulesTestPlain_name$key} from './__generated__/RelayRscStringModulesTestPlain_name.graphql';
import type {GraphQLResponse} from 'relay-runtime/network/RelayNetworkTypes';
import type {Sink} from 'relay-runtime/network/RelayObservable';

const {installRelayHandoff} = require('../../../../rsc-client_EXPERIMENTAL');
const useFragment = require('../../../useFragment');
const {getRelayHandoff} = require('../../RelayHandoff');
const {createRscHandlerProvider} = require('../../RelayRscFieldHandler');
const serverQuery = require('../../serverQuery');
const {flush, handoffOptions, render} = require('../RelayHandoffTestUtils');
const React = require('react');
const TestRenderer = require('react-test-renderer');
const {
  Environment,
  Network,
  Observable,
  RecordSource,
  Store,
  graphql,
} = require('relay-runtime');

const Query = graphql`
  query RelayRscStringModulesTestQuery @server {
    me {
      ...RelayRscStringModulesTest_user @alias(as: "client")
    }
  }
`;

const UserFragment = graphql`
  fragment RelayRscStringModulesTest_user on User {
    nameRenderer @match {
      ...RelayRscStringModulesTestPlain_name
        @module(name: "PlainUserNameRenderer.react")
    }
  }
`;

const PlainFragment = graphql`
  fragment RelayRscStringModulesTestPlain_name on PlainUserNameRenderer {
    panel: stringModulesTestPanel
  }
`;

describe('Relay RSC fields in @module fragments named by string', () => {
  const reference = 'RelayRscStringModulesTestPlain_name$normalization.graphql';
  const handoffReference =
    'RelayRscStringModulesTestPlain_name$handoffNormalization.graphql';
  const ServerNormalization = require('./__generated__/RelayRscStringModulesTestPlain_name$normalization.graphql');
  const HandoffNormalization = require('./__generated__/RelayRscStringModulesTestPlain_name$handoffNormalization.graphql');

  async function serve() {
    const operationLoader = {
      get: () => ServerNormalization,
      load: () => Promise.resolve(ServerNormalization),
    };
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
      operationLoader,
      store: new Store(new RecordSource(), {operationLoader}),
    });
    rsc.bind(environment);
    const result = serverQuery(environment, Query, {});
    sinks[0].next({
      data: {
        me: {
          __typename: 'User',
          id: '4',
          nameRenderer: {
            __module_component_RelayRscStringModulesTest_user:
              'PlainUserNameRenderer.react',
            __module_operation_RelayRscStringModulesTest_user: reference,
            __typename: 'PlainUserNameRenderer',
            plaintext: 'SERVER_ONLY',
          },
        },
      },
    });
    sinks[0].complete();
    return (await result).me?.client;
  }

  it("hands off the module operation as its fragment's client-safe normalization", async () => {
    const handoff = getRelayHandoff(await serve());
    if (handoff == null) {
      throw new Error('Expected a handed-off fragment reference.');
    }
    // The payload waits for the RSC field's component module, which the
    // server loads on its first use of the field.
    const chunk = handoff.payload == null ? await handoff.next : null;
    const payload = handoff.payload ?? chunk?.payload;
    expect(await (chunk?.next ?? handoff.next)).toBe(null);
    // The client loads the module's client-safe normalization by the name the
    // payload holds. The module's data is what that normalization reads: the
    // RSC field's value, not the server-only field its resolver reads.
    expect(payload?.data?.nameRenderer).toEqual({
      __module_component_RelayRscStringModulesTest_user:
        'PlainUserNameRenderer.react',
      __module_operation_RelayRscStringModulesTest_user: handoffReference,
      __typename: 'PlainUserNameRenderer',
      panel: expect.anything(),
    });
    expect(HandoffNormalization.selections).not.toEqual(
      ServerNormalization.selections,
    );
  });
  it('renders the RSC field of a string-named @module on a client whose loader loads artifacts by name', async () => {
    const user = await serve();
    if (user == null) {
      throw new Error('Expected a handed-off fragment reference.');
    }
    // As a Haste loader: each artifact by its name.
    const loader = {
      get: (name: unknown) =>
        name === handoffReference
          ? HandoffNormalization
          : name === reference
            ? ServerNormalization
            : null,
      load: (name: unknown) =>
        Promise.resolve(
          name === handoffReference
            ? HandoffNormalization
            : name === reference
              ? ServerNormalization
              : null,
        ),
    };
    const client = new Environment({
      network: Network.create(() => Observable.create(() => {})),
      operationLoader: loader,
      store: new Store(new RecordSource(), {operationLoader: loader}),
    });
    installRelayHandoff(client, handoffOptions);
    component Panel(renderer: RelayRscStringModulesTestPlain_name$key) {
      const data = useFragment(PlainFragment, renderer);
      return data.panel == null ? 'no panel' : 'panel';
    }
    component Reader(user: RelayRscStringModulesTest_user$key) {
      const data = useFragment(UserFragment, user);
      const renderer = data.nameRenderer;
      return renderer == null ? 'no renderer' : <Panel renderer={renderer} />;
    }
    const renderer = render(client, <Reader user={user} />);
    await TestRenderer.act(() => flush());
    expect(renderer.toJSON()).toBe('panel');
  });
});
