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

// For a GraphQL server that executes operations itself and renders their RSC
// fields in a JS host: the host renders each field from the data the server
// resolved for the field's root fragment selection.

import type {RscFieldExecution} from './relay-hooks/rsc/executeRscField';

const {executeRscField} = require('./relay-hooks/rsc/executeRscField');

export type {RscFieldExecution};

module.exports = {executeRscField};
