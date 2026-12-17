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
  RelayRscFieldValue,
  RelayServerValue,
} from './RelayRscFieldHandler';
import type {
  IEnvironment,
  NormalizationSplitOperation,
  RequestDescriptor,
  Variables,
} from 'relay-runtime';
import type {
  RscFieldDescriptor,
  ServerHandoff,
} from 'relay-runtime/util/RelayConcreteNode';

const {registerRscFields, writeRscField} = require('./RelayRscFieldHandler');
const React = require('react');
const {use} = require('react');
const {
  FRAGMENT_OWNER_KEY,
  FRAGMENTS_KEY,
  getFragment,
} = require('relay-runtime');

// Where a server component reads a value: the fragment and the response keys
// down to it, with a list item's ID, if it has one, instead of its position.
export type RscReadSite = string;

type RscFieldComponent = component(...{...});
type ModuleRecord = {
  component: ?RscFieldComponent,
  readonly loaded: Promise<RscFieldComponent>,
  // Renders the component inline once its module is loaded, and suspends
  // only its own element until then.
  readonly type: RscFieldComponent,
};

// The component a module exports, which only rendering it can check.
declare function getComponent(
  module: unknown,
  name: string,
): ?RscFieldComponent;
function getComponent(module: unknown, name: string): unknown {
  const value =
    module != null && typeof module === 'object' ? module[name] : null;
  return typeof value === 'function' ? value : null;
}

// Process-wide: each RSC component's module, by render ID. A failed load is
// evicted, so the next binding loads it again.
const modules: Map<string, ModuleRecord> = new Map();

function loadRscModule(descriptor: RscFieldDescriptor): ModuleRecord {
  const {componentExportName, definitionID, renderID} = descriptor;
  const existing = modules.get(renderID);
  if (existing != null) {
    return existing;
  }
  const loaded = new Promise<unknown>(resolve =>
    resolve(descriptor.componentModuleProvider()),
  ).then(module => {
    const component = getComponent(module, componentExportName);
    if (component == null) {
      throw new Error(
        `Relay: The module of RSC field \`${definitionID}\` does not ` +
          `export \`${componentExportName}\`.`,
      );
    }
    return component;
  });
  component RelayRscField(...props: {...}) {
    const Component = record.component ?? use(loaded);
    return <Component {...props} />;
  }
  const record: ModuleRecord = {component: null, loaded, type: RelayRscField};
  modules.set(renderID, record);
  loaded.then(
    component => {
      record.component = component;
    },
    () => {
      modules.delete(renderID);
    },
  );
  return record;
}

// Before a server query's I/O: its RSC fields are known to the `rsc` handle
// and their modules start loading. Nothing waits on them.
function prepareRscFields(
  environment: IEnvironment,
  serverHandoff: ?ServerHandoff,
  name: string,
  caller: string = 'serverQuery',
): ?Error {
  const fields = serverHandoff?.rsc ?? [];
  if (
    !registerRscFields(environment, fields, serverHandoff?.serverValues ?? [])
  ) {
    return new Error(
      `${caller}: \`${name}\` has RSC fields or server values, but its ` +
        "Environment has no `rsc` handler: create it with the server entry's " +
        '`createServerEnvironment`, from its config ' +
        '(`createServerEnvironment({network})`) or with a factory that ' +
        'passes the Environment the config it is given ' +
        '(`config => new Environment({...config, network})`). A factory ' +
        'that ignores its config creates an Environment without the handler.',
    );
  }
  fields.forEach(field => loadRscModule(field));
  return null;
}

// The variables of a root fragment's split operation, which names the
// fragment's own variables with the fragment's name as a prefix (so they
// cannot shadow an operation variable read by a fragment it spreads). Their
// values come from `args` when given, otherwise from `variables`.
function rootNormalizationVariables(
  normalization: NormalizationSplitOperation,
  fragmentName: string,
  variables: Variables,
  args?: Variables,
): Variables {
  const prefix = `${fragmentName}$`;
  const result: {[name: string]: unknown} = {...variables};
  (normalization.argumentDefinitions ?? []).forEach(({name}) => {
    if (name.startsWith(prefix)) {
      result[name] = (args ?? variables)[name.slice(prefix.length)];
    }
  });
  return result;
}

// The reference to a value's root fragment, owned by `owner`, and a picker of
// its arguments.
function rootRef(
  value: RelayRscFieldValue | RelayServerValue,
  owner: RequestDescriptor,
): {
  fragment: ReturnType<typeof getFragment>,
  pick: (names: ReadonlyArray<string>) => {[name: string]: unknown},
  ref: {[key: string]: unknown},
} {
  const {descriptor, payload} = value;
  const {__responseKey: _responseKey, ...args} = payload.handleArgs;
  const fragment = getFragment(descriptor.readerFragment);
  const pick = (names: ReadonlyArray<string>) =>
    Object.fromEntries(names.map(name => [name, args[name]]));
  // Root arguments, such as provided variables, are read from the owner.
  const fragmentArgs = pick(
    (fragment.argumentDefinitions ?? [])
      .filter(definition => definition.kind === 'LocalArgument')
      .map(({name}) => name),
  );
  // Like a server fragment reference, its fields are not enumerable: React
  // Flight serializes none of them.
  const ref: {[key: string]: unknown} = {};
  Object.defineProperty(ref, FRAGMENT_OWNER_KEY, {value: owner});
  Object.defineProperty(ref, FRAGMENTS_KEY, {
    value: {[fragment.name]: fragmentArgs},
  });
  Object.defineProperty(ref, '__id', {value: payload.dataID});
  return {fragment, pick, ref};
}

// The values whose module failure already writes a field error.
const failable: WeakSet<RelayRscFieldValue> = new WeakSet();

/**
 * At the exit point: the element an RSC field value renders as, owned by the
 * request that hands it to React. Its key names the value's coordinate and
 * where it was read (`site`), so siblings (two aliases, list items) never
 * collide. It names no request: the same record read at the same site in two
 * requests' results has the same key, so an author who renders those results
 * in one list keys their own wrapper elements.
 */
function bindRscFieldValue(
  environment: IEnvironment,
  value: RelayRscFieldValue,
  owner: RequestDescriptor,
  site: ?RscReadSite,
): React.Node {
  const {descriptor, payload, storageKey} = value;
  const {dataID} = payload;
  const responseKey = payload.handleArgs.__responseKey;
  const key = JSON.stringify([dataID, storageKey, site]);
  const {pick, ref} = rootRef(value, owner);
  const module = loadRscModule(descriptor);
  if (module.component == null && !failable.has(value)) {
    // A module that fails after the value was read fails it as a field.
    failable.add(value);
    module.loaded.catch((error: unknown) =>
      environment.commitUpdate(store =>
        writeRscField(
          store.get(dataID),
          storageKey,
          error instanceof Error ? error : new Error(String(error)),
          responseKey,
        ),
      ),
    );
  }
  const Component = module.type;
  const props = {
    [descriptor.fragmentPropName]: ref,
    args: pick(descriptor.componentArgumentNames),
  };
  return <Component {...props} key={key} />;
}

// The load of an RSC field's component module, while it is still loading.
function getRscModuleLoad(value: RelayRscFieldValue): ?Promise<unknown> {
  const module = loadRscModule(value.descriptor);
  return module.component == null ? module.loaded : null;
}

module.exports = {
  bindRscFieldValue,
  getRscModuleLoad,
  prepareRscFields,
  rootNormalizationVariables,
  rootRef,
};
