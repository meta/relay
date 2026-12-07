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

import type {RelayServerValuesTestAsync$key} from './__generated__/RelayServerValuesTestAsync.graphql';
import type {RelayServerValuesTestBroken$key} from './__generated__/RelayServerValuesTestBroken.graphql';
import type {RelayServerValuesTestDeferred$key} from './__generated__/RelayServerValuesTestDeferred.graphql';
import type {RelayServerValuesTestLength$key} from './__generated__/RelayServerValuesTestLength.graphql';
import type {RelayServerValuesTestList$key} from './__generated__/RelayServerValuesTestList.graphql';
import type {RelayServerValuesTestNested$key} from './__generated__/RelayServerValuesTestNested.graphql';
import type {RelayServerValuesTestNestedAsync$key} from './__generated__/RelayServerValuesTestNestedAsync.graphql';
import type {RelayServerValuesTestNonNullJSON$key} from './__generated__/RelayServerValuesTestNonNullJSON.graphql';
import type {RelayServerValuesTestTone$key} from './__generated__/RelayServerValuesTestTone.graphql';

const {graphql, readInlineData} = require('relay-runtime');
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
 * @relayField User.serverValuesTestAsync: String
 * @rootFragment RelayServerValuesTestAsync
 */
function serverValuesTestAsync(
  rootKey: RelayServerValuesTestAsync$key,
): Promise<string> {
  const user = readFragment(
    graphql`
      fragment RelayServerValuesTestAsync on User @server {
        name
      }
    `,
    rootKey,
  );
  return gate.then(() => `late ${user.name ?? ''}`);
}

/**
 * @relayField User.serverValuesTestDeferred: String
 * @rootFragment RelayServerValuesTestDeferred
 */
function serverValuesTestDeferred(
  rootKey: RelayServerValuesTestDeferred$key,
): string {
  const user = readFragment(
    graphql`
      fragment RelayServerValuesTestDeferred on User @server {
        name
        ...RelayServerValuesTestDeferredInline @defer(label: "lastName")
      }
    `,
    rootKey,
  );
  const {lastName} = readInlineData(
    graphql`
      fragment RelayServerValuesTestDeferredInline on User @inline {
        lastName
      }
    `,
    user,
  );
  return `${user.name ?? ''} ${lastName ?? ''}`;
}

/**
 * @relayField User.serverValuesTestNested: String
 * @rootFragment RelayServerValuesTestNested
 */
function serverValuesTestNested(
  rootKey: RelayServerValuesTestNested$key,
): string {
  const user = readFragment(
    graphql`
      fragment RelayServerValuesTestNested on User @server {
        inner: serverValuesTestAsync
      }
    `,
    rootKey,
  );
  return `nested ${user.inner ?? ''}`;
}

/**
 * @relayField User.serverValuesTestNestedAsync: String
 * @rootFragment RelayServerValuesTestNestedAsync
 */
async function serverValuesTestNestedAsync(
  rootKey: RelayServerValuesTestNestedAsync$key,
): Promise<string> {
  const user = readFragment(
    graphql`
      fragment RelayServerValuesTestNestedAsync on User @server {
        inner: serverValuesTestAsync
      }
    `,
    rootKey,
  );
  return `nested async ${user.inner ?? ''}`;
}

/**
 * @relayField User.serverValuesTestList: [Int]
 * @rootFragment RelayServerValuesTestList
 */
function serverValuesTestList(
  rootKey: RelayServerValuesTestList$key,
): ReadonlyArray<?number> {
  const user = readFragment(
    graphql`
      fragment RelayServerValuesTestList on User @server {
        name
      }
    `,
    rootKey,
  );
  return [user.name?.length ?? 0, null];
}

/**
 * @relayField User.serverValuesTestNonNullJSON: [JSON!]
 * @rootFragment RelayServerValuesTestNonNullJSON
 */
function serverValuesTestNonNullJSON(
  rootKey: RelayServerValuesTestNonNullJSON$key,
): ReadonlyArray<number> {
  const user = readFragment(
    graphql`
      fragment RelayServerValuesTestNonNullJSON on User @server {
        name
      }
    `,
    rootKey,
  );
  // A number-backed custom scalar whose JSON copy is null.
  return [user.name != null ? NaN : 0];
}

// What the value of each tone waits for.
const tones: Map<string, {open: () => void, opened: Promise<void>}> = new Map();
function getTone(tone: string): {open: () => void, opened: Promise<void>} {
  let entry = tones.get(tone);
  if (entry == null) {
    let open: () => void = () => {};
    const opened = new Promise<void>(resolve => {
      open = resolve;
    });
    entry = {open, opened};
    tones.set(tone, entry);
  }
  return entry;
}
function openTone(tone: string): void {
  getTone(tone).open();
}

/**
 * @relayField User.serverValuesTestTone(tone: String!): String
 * @rootFragment RelayServerValuesTestTone
 */
function serverValuesTestTone(
  rootKey: RelayServerValuesTestTone$key,
  args: {tone: string},
): Promise<string> {
  readFragment(
    graphql`
      fragment RelayServerValuesTestTone on User @server {
        name
      }
    `,
    rootKey,
  );
  return getTone(args.tone).opened.then(() => `tone ${args.tone}`);
}

/**
 * @relayField User.serverValuesTestLength: Int
 * @rootFragment RelayServerValuesTestLength
 */
function serverValuesTestLength(
  rootKey: RelayServerValuesTestLength$key,
): number {
  const user = readFragment(
    graphql`
      fragment RelayServerValuesTestLength on User @server {
        name
      }
    `,
    rootKey,
  );
  return (user.name ?? '').length;
}

/**
 * @relayField User.serverValuesTestBroken: String
 * @rootFragment RelayServerValuesTestBroken
 */
function serverValuesTestBroken(
  rootKey: RelayServerValuesTestBroken$key,
): string {
  readFragment(
    graphql`
      fragment RelayServerValuesTestBroken on User @server {
        name
      }
    `,
    rootKey,
  );
  throw new Error('broken');
}

module.exports = {
  closeGate,
  openTone,
  serverValuesTestAsync,
  serverValuesTestBroken,
  serverValuesTestDeferred,
  serverValuesTestLength,
  serverValuesTestList,
  serverValuesTestNonNullJSON,
  serverValuesTestNested,
  serverValuesTestNestedAsync,
  serverValuesTestTone,
};
