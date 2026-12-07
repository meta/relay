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

import type {
  ConcreteRequest,
  DataID,
  NormalizationSplitOperation,
  OperationDescriptor,
  PayloadError,
  Variables,
} from 'relay-runtime';
import type {
  NormalizationModuleImport,
  NormalizationSelection,
} from 'relay-runtime/util/NormalizationNode';

const {createOperationDescriptor} = require('relay-runtime');

// An RSC field's value as the client normalizes it: an already fulfilled
// thenable, which Relay stores as an opaque value and React renders inline.
class RelayRscLeaf {
  readonly status: 'fulfilled' = 'fulfilled';
  readonly value: unknown;
  constructor(value: unknown) {
    this.value = value;
  }
  then(onFulfilled: (value: unknown) => unknown): void {
    onFulfilled(this.value);
  }
}

/**
 * The data of one client fragment root that a server component hands to a
 * client component, carried on the fragment reference as `__handoff`: the
 * GraphQL payloads the server received, as the client fragment's
 * normalization (`fragment`) reads them from the record `dataID` (of type
 * `typeName`), with `variables` (the fragment's arguments and the operation
 * variables it reads). `payload` is the first (null while it waits for its
 * data or a `@module` normalization); `next` resolves with each later one
 * (`@defer`, `@stream`, with its label and its path from the root), and with
 * `null` once the server query is complete. The client executes them as Relay
 * executes a network response.
 */
export type RelayHandoffPayload = {
  readonly data: ?{readonly [responseKey: string]: unknown},
  readonly errors?: ReadonlyArray<PayloadError>,
  readonly label?: string,
  readonly path?: ReadonlyArray<string | number>,
};

export type RelayHandoffChunk = {
  readonly payload: RelayHandoffPayload,
  readonly next: Promise<?RelayHandoffChunk>,
};

export type RelayHandoff = {
  readonly id: string,
  readonly dataID: DataID,
  readonly typeName: ?string,
  readonly fragment: NormalizationSplitOperation,
  readonly variables: Variables,
  readonly payload: ?RelayHandoffPayload,
  readonly next: Promise<?RelayHandoffChunk>,
};

declare function getRelayHandoff(fragmentRef: unknown): ?RelayHandoff;

/**
 * The handoff a fragment reference carries, if any (see RelayServerHandoff).
 */
function getRelayHandoff(fragmentRef: unknown): unknown {
  if (fragmentRef == null || typeof fragmentRef !== 'object') {
    return null;
  }
  const handoff = fragmentRef.__handoff;
  if (handoff == null || typeof handoff !== 'object') {
    return null;
  }
  return handoff;
}

// Whether selections include an `@module` selection that passes `test`.
function someModuleImport(
  selections: ReadonlyArray<NormalizationSelection>,
  test: (moduleImport: NormalizationModuleImport) => boolean,
): boolean {
  return selections.some(selection => {
    switch (selection.kind) {
      case 'ModuleImport':
        return test(selection);
      case 'FragmentSpread':
        return someModuleImport(selection.fragment.selections, test);
      case 'ActorChange':
      case 'ClientEdgeToClientObject':
      case 'ClientEdgeToServerObject':
        return someModuleImport([selection.linkedField], test);
      case 'ClientExtension':
      case 'Condition':
      case 'Defer':
      case 'InlineFragment':
      case 'LinkedField':
      case 'Stream':
        return someModuleImport(selection.selections, test);
      case 'RelayResolver':
      case 'RelayLiveResolver':
        return (
          selection.fragment != null &&
          someModuleImport([selection.fragment], test)
        );
      default:
        return false;
    }
  });
}

/**
 * The operation of a client fragment root: the fragment's normalization,
 * keyed by the handoff `id`, executed from the handed-off record. The client
 * publishes the root's records through it; the server checks with it that
 * the root's data is complete.
 */
function getHandoffOperation(handoff: {
  readonly id: string,
  readonly dataID: DataID,
  readonly fragment: NormalizationSplitOperation,
  readonly typeName?: ?string,
  readonly variables: Variables,
  ...
}): OperationDescriptor {
  const {fragment: normalization} = handoff;
  const request: ConcreteRequest = {
    fragment: {
      argumentDefinitions: [],
      kind: 'Fragment',
      metadata: null,
      name: normalization.name,
      selections: [],
      type: '',
    },
    kind: 'Request',
    operation: {
      argumentDefinitions: Object.keys(handoff.variables).map(name => ({
        defaultValue: null,
        kind: 'LocalArgument',
        name,
      })),
      kind: 'Operation',
      name: normalization.name,
      selections: normalization.selections,
    },
    params: {
      cacheID: handoff.id,
      id: null,
      // The executor normalizes the record's payloads with its type.
      metadata: {rootType: handoff.typeName},
      name: normalization.name,
      operationKind: 'query',
      text: null,
    },
  };
  return createOperationDescriptor(
    request,
    handoff.variables,
    // Pagination and refetch queries extend its data with the values the
    // server's providers gave (see `useLoadMoreFunction`).
    {keepProvidedVariables: true},
    handoff.dataID,
  );
}

module.exports = {
  RelayRscLeaf,
  getHandoffOperation,
  getRelayHandoff,
  someModuleImport,
};
