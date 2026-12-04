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

const RelayNetwork = require('relay-runtime/network/RelayNetwork');
const {graphql} = require('relay-runtime/query/GraphQLTag');
const RelayModernEnvironment = require('relay-runtime/store/RelayModernEnvironment');
const {
  createOperationDescriptor,
} = require('relay-runtime/store/RelayModernOperationDescriptor');
const RelayModernStore = require('relay-runtime/store/RelayModernStore');
const RelayRecordSource = require('relay-runtime/store/RelayRecordSource');
const {
  disallowConsoleErrors,
  disallowWarnings,
} = require('relay-test-utils-internal');

disallowWarnings();
disallowConsoleErrors();

test('passes resolverContext to a resolver read through another resolver', () => {
  const query = graphql`
    query NestedResolverContextTestQuery {
      nested_context_parent
    }
  `;
  const store = new RelayModernStore(RelayRecordSource.create(), {
    resolverContext: {
      greeting: {myHello: 'hello'},
    },
  });
  const environment = new RelayModernEnvironment({
    network: RelayNetwork.create(jest.fn()),
    store,
  });
  const operation = createOperationDescriptor(query, {});

  const snapshot = environment.lookup(operation.fragment);
  // $FlowFixMe[incompatible-use] Lookup is untyped
  expect(snapshot.data.nested_context_parent).toBe('hello');
});
