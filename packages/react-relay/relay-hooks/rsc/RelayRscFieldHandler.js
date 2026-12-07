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
import type {HandlerProvider} from 'relay-runtime/handlers/RelayDefaultHandlerProvider';
import type {
  HandleFieldPayload,
  Handler,
  RecordProxy,
  RecordSourceProxy,
} from 'relay-runtime/store/RelayStoreTypes';
import type {RscFieldDescriptor} from 'relay-runtime/util/RelayConcreteNode';

const {
  __internal: {getStableStorageKey, RelayRecordProxy},
  DefaultHandlerProvider,
} = require('relay-runtime');

/**
 * The value the `rsc` handle writes for an RSC field: what to render, at
 * which record and response key, with which arguments. It names no request:
 * the exit point that hands it to React binds it to its request.
 */
class RelayRscFieldValue {
  readonly descriptor: RscFieldDescriptor;
  readonly payload: HandleFieldPayload;
  readonly storageKey: string;

  constructor(
    descriptor: RscFieldDescriptor,
    payload: HandleFieldPayload,
    storageKey: string,
  ) {
    this.descriptor = descriptor;
    this.payload = payload;
    this.storageKey = storageKey;
  }
}

// A server Environment's RSC fields, by definition ID: those of the
// operations it has executed.
type RscFieldRegistry = {
  readonly fields: Map<string, RscFieldDescriptor>,
};

const registries: WeakMap<IEnvironment, RscFieldRegistry> = new WeakMap();

// Writes an RSC field's value, or null with a field error at its response
// key.
function writeRscField(
  record: ?RecordProxy,
  storageKey: string,
  value: RelayRscFieldValue | Error,
  responseKey: unknown,
): void {
  if (record instanceof RelayRecordProxy) {
    const path = typeof responseKey === 'string' ? [responseKey] : undefined;
    record.setValue__UNSAFE(
      value instanceof Error ? null : value,
      storageKey,
      null,
      value instanceof Error ? [{message: value.message, path}] : [],
    );
  }
}

function createRscFieldHandler(registry: RscFieldRegistry): Handler {
  return {
    update(store: RecordSourceProxy, payload: HandleFieldPayload): void {
      // The compiler names the field in `handleArgs`, beside the arguments
      // the value keeps.
      const {__definitionID: definitionID, ...handleArgs} = payload.handleArgs;
      const record = store.get(payload.dataID);
      if (typeof definitionID !== 'string' || record == null) {
        return;
      }
      const storageKey = getStableStorageKey(
        'rsc$' + definitionID,
        payload.args,
      );
      // One value per coordinate; a field error may be written over.
      if (record.getValue(storageKey) instanceof RelayRscFieldValue) {
        return;
      }
      const field = registry.fields.get(definitionID);
      writeRscField(
        record,
        storageKey,
        field != null
          ? new RelayRscFieldValue(field, {...payload, handleArgs}, storageKey)
          : new Error(`Relay: Unknown RSC field \`${definitionID}\`.`),
        handleArgs.__responseKey,
      );
    },
  };
}

/**
 * The `handlerProvider` of a server Environment that executes operations with
 * RSC fields: it answers the `rsc` handle and defers every other handle to
 * `base` (Relay's default). `bind` connects the Environment created with it,
 * so that its operations' RSC fields are known to the handle.
 */
function createRscHandlerProvider(base?: ?HandlerProvider): {
  bind: (environment: IEnvironment) => void,
  handlerProvider: HandlerProvider,
} {
  const registry: RscFieldRegistry = {fields: new Map()};
  const handler = createRscFieldHandler(registry);
  const fallback = base ?? DefaultHandlerProvider;
  return {
    // An Environment created with an earlier provider keeps that provider's
    // registry: its handler reads it.
    bind: environment => {
      if (!registries.has(environment)) {
        registries.set(environment, registry);
      }
    },
    handlerProvider: handle => (handle === 'rsc' ? handler : fallback(handle)),
  };
}

// Makes an operation's RSC fields known to the `rsc` handle of `environment`.
// False if the Environment was not created with `createRscHandlerProvider`.
function registerRscFields(
  environment: IEnvironment,
  fields: ReadonlyArray<RscFieldDescriptor>,
): boolean {
  if (fields.length === 0) {
    return true;
  }
  const registry = registries.get(environment);
  if (registry == null) {
    return false;
  }
  fields.forEach(field => registry.fields.set(field.definitionID, field));
  return true;
}

module.exports = {
  createRscHandlerProvider,
  registerRscFields,
  RelayRscFieldValue,
  writeRscField,
};
