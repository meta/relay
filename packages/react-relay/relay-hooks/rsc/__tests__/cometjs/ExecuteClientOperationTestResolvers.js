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

// The Relay RSC fields and server values the
// client-rooted operation tests select.

import type {ExecuteClientOperationTestAsync$key} from './__generated__/ExecuteClientOperationTestAsync.graphql';
import type {ExecuteClientOperationTestBroken$key} from './__generated__/ExecuteClientOperationTestBroken.graphql';
import type {ExecuteClientOperationTestPanel_user$key} from './__generated__/ExecuteClientOperationTestPanel_user.graphql';
import type {ExecuteClientOperationTestStaggered$key} from './__generated__/ExecuteClientOperationTestStaggered.graphql';
import type {ExecuteClientOperationTestValue$key} from './__generated__/ExecuteClientOperationTestValue.graphql';

const {graphql} = require('relay-runtime');
const {readFragment} = require('relay-runtime/store/ResolverFragments');

// What the async server value waits for.
let release: () => void = () => {};
let gate: Promise<void> = Promise.resolve();
function closeGate(): () => void {
  gate = new Promise(resolve => {
    release = resolve;
  });
  return () => release();
}

/**
 * @relayField User.clientRootedValue: String
 * @rootFragment ExecuteClientOperationTestValue
 */
function clientRootedValue(
  rootKey: ExecuteClientOperationTestValue$key,
): string {
  const user = readFragment(
    graphql`
      fragment ExecuteClientOperationTestValue on User @server {
        name
      }
    `,
    rootKey,
  );
  return `value of ${user.name ?? ''}`;
}

/**
 * @relayField User.clientRootedAsync: String
 * @rootFragment ExecuteClientOperationTestAsync
 */
function clientRootedAsync(
  rootKey: ExecuteClientOperationTestAsync$key,
): Promise<string> {
  const user = readFragment(
    graphql`
      fragment ExecuteClientOperationTestAsync on User @server {
        name
      }
    `,
    rootKey,
  );
  return gate.then(() => `late ${user.name ?? ''}`);
}

// What each staggered server value waits for, by its user's name.
const staggerGates: Map<string, Promise<void>> = new Map();
const staggerReleases: Map<string, () => void> = new Map();
function staggerGate(name: string): Promise<void> {
  let gate = staggerGates.get(name);
  if (gate == null) {
    gate = new Promise(resolve => {
      staggerReleases.set(name, resolve);
    });
    staggerGates.set(name, gate);
  }
  return gate;
}
function releaseStaggered(name: string): void {
  void staggerGate(name);
  staggerReleases.get(name)?.();
}

/**
 * @relayField User.clientRootedStaggered: String
 * @rootFragment ExecuteClientOperationTestStaggered
 */
function clientRootedStaggered(
  rootKey: ExecuteClientOperationTestStaggered$key,
): Promise<string> {
  const user = readFragment(
    graphql`
      fragment ExecuteClientOperationTestStaggered on User @server {
        name
      }
    `,
    rootKey,
  );
  const name = user.name ?? '';
  return staggerGate(name).then(() => `staggered ${name}`);
}

/**
 * @relayField User.clientRootedBroken: String
 * @rootFragment ExecuteClientOperationTestBroken
 */
function clientRootedBroken(
  rootKey: ExecuteClientOperationTestBroken$key,
): string {
  readFragment(
    graphql`
      fragment ExecuteClientOperationTestBroken on User @server {
        name
      }
    `,
    rootKey,
  );
  throw new Error('broken value');
}

/**
 * @relayField User.clientRootedPanel(greeting: String): RelayRscValue
 * @rootFragment ExecuteClientOperationTestPanel_user
 */
const panelFragment = graphql`
  fragment ExecuteClientOperationTestPanel_user on User @server {
    name
  }
`;

// Never rendered here: the tests check the element the server binds.
function ClientRootedPanel(props: {
  user: ExecuteClientOperationTestPanel_user$key,
  args: {greeting: ?string},
}): null {
  void panelFragment;
  return null;
}

module.exports = {
  ClientRootedPanel,
  clientRootedAsync,
  clientRootedBroken,
  clientRootedStaggered,
  clientRootedValue,
  closeGate,
  releaseStaggered,
};
