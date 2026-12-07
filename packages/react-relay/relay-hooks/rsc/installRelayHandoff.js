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

import type {IEnvironment} from 'relay-runtime';

const invariant = require('invariant');
const {RelayFeatureFlags} = require('relay-runtime');

export type RelayHandoffOptions = {
  /**
   * The host's part of the handoff, a hook that Relay calls on every render
   * of a reader of the Environment. It returns a function that renders again
   * from the server the response a handed-off reference came from (the page,
   * or the Cell when the host has them), as Next.js's `router.refresh()` does,
   * and may return a promise that settles once that rendering is done.
   *
   * Relay calls it when the Store can no longer resolve a handed-off root a
   * reader renders: the response it came from (e.g. a cached page) is no
   * longer valid. It calls it once per root, after the render, and suspends
   * the root's readers until the host's new rendering replaces them, or until
   * the promise settles: a reader rendered after that reads what the Store
   * has, and a rejection is thrown to the root's readers until the host
   * renders the response again. It does not call it while rendering on the
   * server (`environment.isServer()`).
   *
   * A host should return a promise, so that a failed rendering reaches the
   * reader; without one, its new rendering must replace the reader.
   */
  readonly useRefresh: hook () => () => void | PromiseLike<unknown>,
};

/**
 * Makes `useFragment` (and the hooks built on it) read, from `environment`,
 * the fragment references that server components hand client components (see
 * `serverQuery`), with the host's part given in `options`. Other Environments
 * are unaffected: their readers call no extra hooks. Importing this module
 * alone changes nothing.
 *
 * Call it once per Environment, before a fragment is first read from it: for
 * example where the Environment is created. It throws if a fragment has
 * already been read from that Environment, because components that already
 * rendered would then call a different number of hooks. For the same reason,
 * a mounted reader must not move between an Environment with it installed
 * and one without.
 */
function installRelayHandoff(
  environment: IEnvironment,
  options: RelayHandoffOptions,
): void {
  invariant(
    RelayFeatureFlags.ENABLE_EXPLICIT_NULL_FRAGMENT_ARGUMENTS,
    'installRelayHandoff: Relay RSC requires ' +
      '`RelayFeatureFlags.ENABLE_EXPLICIT_NULL_FRAGMENT_ARGUMENTS` (on by ' +
      'default). Set `RelayFeatureFlags.ENABLE_EXPLICIT_NULL_FRAGMENT_ARGUMENTS ' +
      '= true`, with `RelayFeatureFlags` from `relay-runtime`.',
  );
  invariant(
    typeof options?.useRefresh === 'function',
    'installRelayHandoff: Expected `options.useRefresh`.',
  );
  const {installHandoffHook} = require('./RelayHandoffSeam');
  const {setHandoffOptions, useRelayHandoff} = require('./useRelayHandoff');
  installHandoffHook(environment, useRelayHandoff);
  setHandoffOptions(environment, options);
}

module.exports = installRelayHandoff;
