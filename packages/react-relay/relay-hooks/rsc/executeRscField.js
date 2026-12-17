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

// An RSC field of an operation a GraphQL server executed itself: the server
// sends the data of the field's root fragment selection, and the field's
// element renders from it.

import type {
  DataID,
  IEnvironment,
  PayloadData,
  PayloadError,
  Variables,
} from 'relay-runtime';
import type {RscFieldDescriptor} from 'relay-runtime/util/RelayConcreteNode';

const {getHandoffOperation} = require('./RelayHandoff');
const {
  bindRscFieldValue,
  rootNormalizationVariables,
} = require('./RelayRscFieldBinding');
const {RelayRscFieldValue} = require('./RelayRscFieldHandler');
const {startServerExecution} = require('./RelayServerExecution');
const React = require('react');
const {
  __internal: {getStableStorageKey},
  Observable,
  getFragment,
} = require('relay-runtime');

export type RscFieldExecution = {
  // The field. Its root fragment selection is read by its
  // `normalizationFragment`, not through root fragment instances.
  readonly field: RscFieldDescriptor,
  // The record the field is on, and its type.
  readonly dataID: DataID,
  readonly typeName: string,
  // What the server returned for the selection at that record, and the errors
  // in it, with paths from the record.
  readonly data: PayloadData,
  readonly errors?: Array<PayloadError>,
  // The field's arguments: its root fragment's and its component's.
  readonly args?: Variables,
  // The operation's variables.
  readonly variables?: Variables,
};

/**
 * The element of an RSC field, rendered from the data the server returned for
 * its root fragment selection, for the host to render to Flight. The field's
 * server components read that data with `useServerFragment`, through the
 * execution this registers, whichever Environment their call gets.
 */
function executeRscField(
  environment: IEnvironment,
  {
    args = {},
    data,
    dataID,
    errors,
    field,
    typeName,
    variables = {},
  }: RscFieldExecution,
): React.Node {
  const normalization = field.normalizationFragment;
  const operation = getHandoffOperation({
    dataID,
    fragment: normalization,
    id: `${normalization.name}:${dataID}`,
    typeName,
    // The root fragment's own arguments take the field's values; every other
    // variable is the operation's.
    variables: rootNormalizationVariables(
      normalization,
      getFragment(field.readerFragment).name,
      variables,
      args,
    ),
  });
  // The execution that owns the field's root fragment reference: the field's
  // server components read its data through it. A failure fails those reads.
  startServerExecution(environment, operation, null, {
    caller: 'executeRscField',
    dedupe: false,
    execute: () =>
      environment.executeWithSource({
        operation,
        source: Observable.from(errors != null ? {data, errors} : {data}),
      }),
    onEnd: () => {},
    onPayload: () => {},
  }).first.catch(() => {});
  // As the `rsc` handle writes it.
  const storageKey = getStableStorageKey(`rsc$${field.definitionID}`, args);
  const value = new RelayRscFieldValue(
    field,
    {
      args,
      dataID,
      fieldKey: storageKey,
      handle: 'rsc',
      handleArgs: args,
      handleKey: storageKey,
    },
    storageKey,
  );
  return bindRscFieldValue(environment, value, operation.request, null);
}

module.exports = {executeRscField};
