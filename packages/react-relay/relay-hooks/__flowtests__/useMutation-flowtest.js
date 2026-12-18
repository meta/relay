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

import type {UseMutationConfig} from '../useMutation';

type TestMutation = {
  response: {readonly node: ?{readonly id: string}},
  variables: {readonly id: string},
  rawResponse?: {},
};

// cacheConfig is accepted and forwarded to commitMutation
({
  variables: {id: '1'},
  cacheConfig: {metadata: {headers: {'X-Custom-Header': 'value'}}},
}) as UseMutationConfig<TestMutation>;

// cacheConfig is optional
({variables: {id: '1'}}) as UseMutationConfig<TestMutation>;

// cacheConfig must be a CacheConfig
({
  variables: {id: '1'},
  // $FlowExpectedError[incompatible-type]
  cacheConfig: 'not an object',
}) as UseMutationConfig<TestMutation>;
