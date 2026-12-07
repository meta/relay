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

const {
  MultiActorEnvironment,
  getActorIdentifier,
} = require('../../multi-actor-environment');
const RelayNetwork = require('../../network/RelayNetwork');
const defaultGetDataID = require('../defaultGetDataID');
const RelayModernEnvironment = require('../RelayModernEnvironment');
const RelayModernStore = require('../RelayModernStore');
const RelayRecordSource = require('../RelayRecordSource');
const {disallowWarnings} = require('relay-test-utils-internal');

disallowWarnings();

describe('getDataID()', () => {
  const getDataID = (
    fieldValue: {readonly [key: string]: unknown},
    typeName: string,
  ) => `${typeName}:${String(fieldValue.id)}`;

  it('returns the getDataID the environment was created with', () => {
    const environment = new RelayModernEnvironment({
      getDataID,
      network: RelayNetwork.create(jest.fn()),
      store: new RelayModernStore(RelayRecordSource.create()),
    });
    expect(environment.getDataID()).toBe(getDataID);
  });

  it('returns the default getDataID otherwise', () => {
    const environment = new RelayModernEnvironment({
      network: RelayNetwork.create(jest.fn()),
      store: new RelayModernStore(RelayRecordSource.create()),
    });
    expect(environment.getDataID()).toBe(defaultGetDataID);
  });

  it("returns an actor environment's getDataID from its multi-actor environment", () => {
    const multiActorEnvironment = new MultiActorEnvironment({
      createNetworkForActor: () => RelayNetwork.create(jest.fn()),
      getDataID,
    });
    const environment = multiActorEnvironment.forActor(
      getActorIdentifier('actor'),
    );
    expect(multiActorEnvironment.getDataID()).toBe(getDataID);
    expect(environment.getDataID?.()).toBe(getDataID);
  });
});
