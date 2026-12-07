/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @format
 * @oncall relay
 */

'use strict';

// Not Flow: Relay's Flow setup has no types for Node's built-in modules.

/**
 * Runs the JavaScript garbage collector, then the finalizers it schedules.
 */
async function collectGarbage() {
  require('v8').setFlagsFromString('--expose_gc');
  const gc = require('vm').runInNewContext('gc');
  for (let ii = 0; ii < 5; ii++) {
    gc();
    await new Promise(resolve => require('timers').setImmediate(resolve));
  }
}

module.exports = collectGarbage;
