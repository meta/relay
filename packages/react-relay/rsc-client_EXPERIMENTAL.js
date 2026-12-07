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

'use client';
'use strict';

// RSC field values in streamed lists (`@stream`, connections): render each
// value inside its own `<Suspense>`, so that rows reveal as their values
// arrive. Data that arrives once a list is on screen is published in a
// transition, so without one, rows that arrive while an earlier row's value is
// still on its way reveal together when it arrives.

import type {RelayHandoffOptions} from './relay-hooks/rsc/installRelayHandoff';
import type {PreloadedQueryRef} from './relay-hooks/rsc/serverPreloadQuery';

const installRelayHandoff = require('./relay-hooks/rsc/installRelayHandoff');
const {
  deliverClientOperation,
  wrapRscNodes,
} = require('./relay-hooks/rsc/RelayClientOperationPayload');
const useQueryFromServer = require('./relay-hooks/rsc/useQueryFromServer');

export type {PreloadedQueryRef, RelayHandoffOptions};

module.exports = {
  // Delivers a client-rooted operation's payload chain, decoded from its
  // Flight response, to the client's network sink.
  deliverClientOperation,
  installRelayHandoff,
  useQueryFromServer,
  // Prepares a decoded client-rooted operation payload for the client's
  // normalizer.
  wrapRscNodes,
};
