/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {runInteractions} = require('../src/runInteractions');

test('a `release` step opens its gate only once React has hydrated the page', async () => {
  const calls = [];
  let finishHydration = null;
  const rsc = {
    releaseGate: async name => {
      calls.push(`release ${name}`);
    },
    waitForHydration: () =>
      new Promise(resolve => {
        finishHydration = () => {
          calls.push('hydrated');
          resolve();
        };
      }),
  };
  const steps = runInteractions(['release "members"'], rsc);
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(calls).toEqual([]);
  finishHydration?.();
  await steps;
  expect(calls).toEqual(['hydrated', 'release members']);
});
