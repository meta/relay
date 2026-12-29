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

import type {RefetchOptions} from '../../hooks';
import type {Options as LegacyRefetchOptions} from '../legacy/useRefetchableFragmentNode';
import type {Options as InternalRefetchOptions} from '../useRefetchableFragmentInternal';

// The exported RefetchOptions type accepts metadata
const options: RefetchOptions = {
  fetchPolicy: 'network-only',
  metadata: {headers: {'X-Custom-Header': 'value'}},
};

// The exported type and both refetch implementations' option types stay
// interchangeable, so code annotated with RefetchOptions keeps working
declare var legacyOptions: LegacyRefetchOptions;
declare var internalOptions: InternalRefetchOptions;
options as InternalRefetchOptions;
legacyOptions as InternalRefetchOptions;
internalOptions as LegacyRefetchOptions;

// $FlowExpectedError[incompatible-type] : metadata must be an object
({metadata: 'not an object'}) as RefetchOptions;
