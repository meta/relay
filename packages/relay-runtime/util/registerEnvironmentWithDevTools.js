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

import type {IEnvironment} from '../store/RelayStoreTypes';

declare var global: {
  __RELAY_DEVTOOLS_HOOK__?: {
    registerEnvironment: (environment: IEnvironment) => void,
    ...
  },
  ...
};

function registerEnvironmentWithDevTools(environment: IEnvironment): void {
  // Register this Relay Environment with Relay DevTools if it exists.
  // Note: this must always be the last step in the constructor.
  const _global =
    typeof global !== 'undefined'
      ? global
      : // $FlowFixMe[cannot-resolve-name]
        typeof window !== 'undefined'
        ? // $FlowFixMe[cannot-resolve-name]
          window
        : undefined;

  // $FlowFixMe[incompatible-use] D61394600
  const devToolsHook = _global && _global.__RELAY_DEVTOOLS_HOOK__;
  if (devToolsHook) {
    // $FlowFixMe[incompatible-type] D61394600
    devToolsHook.registerEnvironment(environment);
  }
}

module.exports = registerEnvironmentWithDevTools;
