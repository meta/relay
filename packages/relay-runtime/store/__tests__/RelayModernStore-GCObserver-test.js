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

import type {LogEvent} from '../RelayStoreTypes';

const RelayNetwork = require('../../network/RelayNetwork');
const {graphql} = require('../../query/GraphQLTag');
const createGCReadAuditor = require('../createGCReadAuditor_EXPERIMENTAL');
const {
  RELAY_RESOLVER_LIVE_STATE_SUBSCRIPTION_KEY,
} = require('../live-resolvers/LiveResolverCache');
const RelayModernEnvironment = require('../RelayModernEnvironment');
const {
  createOperationDescriptor,
} = require('../RelayModernOperationDescriptor');
const RelayModernRecord = require('../RelayModernRecord');
const RelayModernStore = require('../RelayModernStore');
const RelayRecordSource = require('../RelayRecordSource');
const RelayReferenceMarker = require('../RelayReferenceMarker');
const {ROOT_ID, ROOT_TYPE} = require('../RelayStoreUtils');

const NodeQuery = graphql`
  query RelayModernStoreGCObserverTestQuery($id: ID!) {
    node(id: $id) {
      __typename
    }
  }
`;

describe('gcObserver_EXPERIMENTAL', () => {
  let source;
  let store;
  let queue: Array<() => void>;
  let logEvents: Array<LogEvent>;
  let dryCollections: Array<{
    roots: Map<string, number>,
    unreferencedIDs: Array<string>,
  }>;
  let reads: Array<string>;

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function runNext() {
    const job = queue.shift();
    if (job != null) {
      job();
    }
  }

  function runAll() {
    while (queue.length > 0) {
      runNext();
    }
  }

  function getRecord(dataID: string) {
    const record = source.get(dataID);
    if (record == null) {
      throw new Error(`Expected record ${dataID}`);
    }
    return record;
  }

  function write(nodeID: string, name?: string) {
    store.publish(
      RelayRecordSource.create({
        [nodeID]:
          name == null
            ? {__id: nodeID, __typename: 'User'}
            : {__id: nodeID, __typename: 'User', name},
        [ROOT_ID]: {
          __id: ROOT_ID,
          __typename: ROOT_TYPE,
          [`node(id:"${nodeID}")`]: {__ref: nodeID},
        },
      }),
    );
    store.notify();
  }

  function operation(nodeID: string) {
    return createOperationDescriptor(NodeQuery, {id: nodeID});
  }

  function createStore(withObserver: boolean, dryRun?: boolean) {
    queue = [];
    logEvents = [];
    dryCollections = [];
    reads = [];
    source = RelayRecordSource.create();
    store = new RelayModernStore(source, {
      gcObserver_EXPERIMENTAL: withObserver
        ? {
            onDryCollection: result => {
              const unreferencedIDs: Array<string> = [];
              result.unreferencedIDs.forEach(dataID => {
                unreferencedIDs.push(dataID);
              });
              dryCollections.push({
                roots: new Map(result.roots),
                unreferencedIDs: unreferencedIDs.sort(),
              });
            },
            onRead: (snapshot, kind) => {
              reads.push(kind);
            },
          }
        : null,
      gcDryRun_EXPERIMENTAL: dryRun,
      gcReleaseBufferSize: 0,
      gcScheduler: job => {
        queue.push(job);
      },
      log: event => {
        logEvents.push(event);
      },
    });
  }

  function gcEvents() {
    return logEvents.filter(event => event.name.startsWith('store.gc'));
  }

  it('without an observer, a held collection does not mark', () => {
    createStore(false);
    write('a');
    const retainA = store.retain(operation('a'));
    store.holdGC();
    retainA.dispose();
    expect(queue).toEqual([]);
    expect(source.has('a')).toBe(true);
  });

  it('an observer without dry mode preserves real collection', () => {
    createStore(true);
    write('a');
    write('b');
    const retainA = store.retain(operation('a'));
    const retainB = store.retain(operation('b'));
    retainB.dispose();
    runAll();
    expect(source.has('b')).toBe(false);
    expect(dryCollections).toEqual([]);
    expect(gcEvents().map(event => event.name)).toEqual([
      'store.gc.start',
      'store.gc.end',
    ]);
    retainA.dispose();
  });

  it.each([true, false])(
    'dry marking ignores holds while real marking waits for the last hold (dry: %s)',
    dry => {
      createStore(true, dry);
      const mark = jest.spyOn(RelayReferenceMarker, 'mark');
      const unsubscribe = jest.fn();
      write('a');
      write('b');
      // As a Live Resolver's record holds its subscription.
      const recordB = RelayModernRecord.clone(getRecord('b'));
      RelayModernRecord.setValue(
        recordB,
        RELAY_RESOLVER_LIVE_STATE_SUBSCRIPTION_KEY,
        unsubscribe,
      );
      source.set('b', recordB);
      const retainA = store.retain(operation('a'));
      const retainB = store.retain(operation('b'));
      const firstHold = store.holdGC();
      const lastHold = store.holdGC();
      retainB.dispose();
      const remove = jest.spyOn(source, 'remove');
      runAll();
      expect(mark).toHaveBeenCalledTimes(dry ? 1 : 0);
      expect(dryCollections.map(c => c.unreferencedIDs)).toEqual(
        dry ? [['b']] : [],
      );
      expect(remove).not.toHaveBeenCalled();
      expect(unsubscribe).not.toHaveBeenCalled();
      expect(gcEvents()).toEqual([]);

      firstHold.dispose();
      runAll();
      expect(mark).toHaveBeenCalledTimes(dry ? 1 : 0);
      expect(dryCollections.map(c => c.unreferencedIDs)).toEqual(
        dry ? [['b']] : [],
      );

      lastHold.dispose();
      runAll();
      expect(mark).toHaveBeenCalledTimes(1);
      expect(mark.mock.calls[0][1]).toEqual(operation('a').root);
      expect(source.has('a')).toBe(true);
      expect(source.has('b')).toBe(dry);
      expect(unsubscribe).toHaveBeenCalledTimes(dry ? 0 : 1);
      if (dry) {
        expect(remove).not.toHaveBeenCalled();
        expect(dryCollections).toEqual([
          {
            roots: new Map([[operation('a').request.identifier, 1]]),
            unreferencedIDs: ['b'],
          },
        ]);
        expect(gcEvents()).toEqual([]);
      } else {
        expect(remove).toHaveBeenCalledWith('b');
        expect(dryCollections).toEqual([]);
        expect(gcEvents().map(event => event.name)).toEqual([
          'store.gc.start',
          'store.gc.end',
        ]);
      }
      mark.mockRestore();
      retainA.dispose();
    },
  );

  it.each([true, false])(
    'a between-yield hold only cancels real marking (dry: %s)',
    dry => {
      createStore(true, dry);
      const mark = jest.spyOn(RelayReferenceMarker, 'mark');
      write('a');
      write('b');
      write('c');
      const retainA = store.retain(operation('a'));
      const retainB = store.retain(operation('b'));
      const retainC = store.retain(operation('c'));
      retainB.dispose();
      runNext();
      expect(mark).toHaveBeenCalledTimes(1);
      const hold = store.holdGC();
      runNext();
      expect(mark).toHaveBeenCalledTimes(dry ? 2 : 1);
      expect(dryCollections).toEqual([]);
      hold.dispose();
      runAll();
      expect(mark).toHaveBeenCalledTimes(dry ? 2 : 3);
      expect(mark.mock.calls[0][2] === mark.mock.calls[1][2]).toBe(dry);
      expect(dryCollections.map(c => c.unreferencedIDs)).toEqual(
        dry ? [['b']] : [],
      );
      expect(source.has('b')).toBe(dry);
      retainA.dispose();
      retainC.dispose();
    },
  );

  it('reports an unrestored read after held diagnostic collection without mutating records', () => {
    queue = [];
    source = RelayRecordSource.create({tombstone: null});
    const onFinding = jest.fn();
    const onCollection = jest.fn();
    const auditor = createGCReadAuditor({
      onFinding,
      onCollection,
      maxFindings: 1,
    });
    const collection = jest.spyOn(auditor.observer, 'onDryCollection');
    store = new RelayModernStore(source, {
      gcDryRun_EXPERIMENTAL: true,
      gcObserver_EXPERIMENTAL: auditor.observer,
      log: auditor.log,
      gcReleaseBufferSize: 0,
      gcScheduler: job => {
        queue.push(job);
      },
    });
    write('a');
    write('b');
    write('c');
    const keep = store.retain(operation('a'));
    const release = store.retain(operation('b'));
    const hold = store.holdGC();
    const before = JSON.stringify(source.toJSON());
    const remove = jest.spyOn(source, 'remove');
    release.dispose();
    runAll();
    expect(collection).toHaveBeenCalledTimes(1);
    expect(collection.mock.calls[0][0].roots).toEqual(
      new Map([[operation('a').request.identifier, 1]]),
    );
    expect(onCollection).toHaveBeenCalledTimes(1);
    expect(onCollection).toHaveBeenCalledWith({
      pass: 1,
      totalRecords: 4,
      wouldCollectRecords: 2,
    });
    expect(collection.mock.calls[0][0].unreferencedIDs).toEqual(
      new Set(['b', 'c', 'tombstone']),
    );
    expect(onFinding).not.toHaveBeenCalled();
    store.lookup(operation('b').fragment);
    store.lookup(operation('c').fragment);
    for (let i = 0; i < 1005; i++) {
      store.lookup(operation('b').fragment);
    }
    expect(onFinding).toHaveBeenCalledTimes(1007);
    expect(onFinding.mock.calls[0][0]).toEqual(onFinding.mock.calls[1][0]);
    expect(onFinding).toHaveBeenCalledWith(
      expect.objectContaining({kind: 'recovery_unknown'}),
    );
    expect(auditor.getCounts()).toEqual(
      expect.objectContaining({
        observations: 1007,
        emitted: 1007,
      }),
    );
    expect(JSON.stringify(source.toJSON())).toBe(before);
    expect(remove).not.toHaveBeenCalled();
    hold.dispose();
    runAll();
    expect(collection).toHaveBeenCalledTimes(1);
    expect(onCollection).toHaveBeenCalledTimes(1);
    keep.dispose();
  });

  it.each([true, false])(
    'only completes eligible dry passes after restart/optimism (dry: %s)',
    dry => {
      queue = [];
      source = RelayRecordSource.create();
      const onCollection = jest.fn();
      const auditor = createGCReadAuditor({onFinding: jest.fn(), onCollection});
      store = new RelayModernStore(source, {
        gcDryRun_EXPERIMENTAL: dry,
        gcObserver_EXPERIMENTAL: auditor.observer,
        log: auditor.log,
        gcReleaseBufferSize: 0,
        gcScheduler: job => {
          queue.push(job);
        },
      });
      write('a');
      write('b');
      write('c');
      const keepA = store.retain(operation('a'));
      const keepB = store.retain(operation('b'));
      const release = store.retain(operation('c'));
      release.dispose();
      runNext();
      expect(onCollection).not.toHaveBeenCalled();
      write('d');
      const keepD = store.retain(operation('d'));
      runNext();
      expect(onCollection).not.toHaveBeenCalled();
      const hold = store.holdGC();
      store.snapshot();
      store.scheduleGC();
      runAll();
      expect(onCollection).not.toHaveBeenCalled();
      store.restore();
      hold.dispose();
      runAll();
      expect(onCollection).toHaveBeenCalledTimes(dry ? 1 : 0);
      if (dry) {
        expect(onCollection).toHaveBeenCalledWith({
          pass: 1,
          totalRecords: 5,
          wouldCollectRecords: 1,
        });
      }
      expect(source.has('c')).toBe(dry);
      keepA.dispose();
      keepB.dispose();
      keepD.dispose();
    },
  );

  it('restarts after a write and reports the roots of the completed pass', () => {
    createStore(true, true);
    const mark = jest.spyOn(RelayReferenceMarker, 'mark');
    write('a');
    write('b');
    write('c');
    const retainA = store.retain(operation('a'));
    const retainB = store.retain(operation('b'));
    const retainC = store.retain(operation('c'));
    retainC.dispose();
    // The first step marks one root and yields.
    runNext();
    expect(mark).toHaveBeenCalledTimes(1);
    expect(dryCollections).toEqual([]);
    // A write moves the epoch even while diagnostics ignore a new hold.
    const hold = store.holdGC();
    write('d');
    const retainD = store.retain(operation('d'));
    runAll();
    expect(mark).toHaveBeenCalledTimes(4);
    expect(mark.mock.calls[0][2]).not.toBe(mark.mock.calls[1][2]);
    expect(dryCollections).toEqual([
      {
        roots: new Map([
          [operation('a').request.identifier, 1],
          [operation('b').request.identifier, 1],
          [operation('d').request.identifier, 1],
        ]),
        unreferencedIDs: ['c'],
      },
    ]);
    hold.dispose();
    expect(dryCollections).toHaveLength(1);
    retainA.dispose();
    retainB.dispose();
    retainD.dispose();
  });

  it('snapshot() cancels marking and restore() schedules a fresh pass', () => {
    createStore(true, true);
    const mark = jest.spyOn(RelayReferenceMarker, 'mark');
    write('a');
    write('b');
    const retainA = store.retain(operation('a'));
    const retainB = store.retain(operation('b'));
    retainB.dispose();
    runNext();
    expect(mark).toHaveBeenCalledTimes(1);
    store.snapshot();
    store.scheduleGC();
    store.__gc();
    runAll();
    expect(mark).toHaveBeenCalledTimes(1);
    expect(dryCollections).toEqual([]);
    store.restore();
    runAll();
    expect(mark).toHaveBeenCalledTimes(2);
    expect(mark.mock.calls[0][2]).not.toBe(mark.mock.calls[1][2]);
    expect(dryCollections.map(c => c.unreferencedIDs)).toEqual([['b']]);
    retainA.dispose();
  });

  it('does not collect on restore() when no collection was stopped', () => {
    createStore(true, true);
    write('a');
    write('b');
    const retainA = store.retain(operation('a'));
    const retainB = store.retain(operation('b'));
    retainB.dispose();
    runAll();
    expect(dryCollections.length).toBe(1);
    // An optimistic update that starts and ends after the collection.
    store.snapshot();
    store.restore();
    runAll();
    expect(dryCollections.length).toBe(1);
    retainA.dispose();
  });

  it.each([true, false])(
    'uses normal cancellation and scheduling around Environment optimistic updates (dry: %s)',
    dry => {
      createStore(dry, dry);
      const environment = new RelayModernEnvironment({
        network: RelayNetwork.create(() => Promise.resolve({data: {}})),
        store,
      });
      const collections = () =>
        dry
          ? dryCollections.length
          : gcEvents().filter(event => event.name === 'store.gc.end').length;
      write('a');
      write('b');
      const keep = environment.retain(operation('a'));
      const release = environment.retain(operation('b'));
      release.dispose();
      // The collection marks one root and yields. An optimistic update stops
      // it, and the end of the update starts it again.
      runNext();
      const first = environment.applyUpdate({
        storeUpdater: proxyStore => {
          proxyStore.get('a')?.setValue('First', 'name');
        },
      });
      first.dispose();
      runAll();
      expect(collections()).toBe(1);
      // A later optimistic update stops no collection, so its end starts none.
      const second = environment.applyUpdate({
        storeUpdater: proxyStore => {
          proxyStore.get('a')?.setValue('Second', 'name');
        },
      });
      second.dispose();
      runAll();
      expect(collections()).toBe(1);
      expect(source.has('b')).toBe(dry);
      keep.dispose();
    },
  );

  it.each([
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ])(
    'keeps the eligible request across release order (dry: %s, hold first: %s)',
    (dry, holdFirst) => {
      createStore(dry, dry);
      write('a');
      write('b');
      const retainA = store.retain(operation('a'));
      const retainB = store.retain(operation('b'));
      const hold = store.holdGC();
      retainB.dispose();
      store.snapshot();
      if (holdFirst) {
        hold.dispose();
        store.restore();
      } else {
        store.restore();
        hold.dispose();
      }
      runAll();
      if (dry) {
        expect(dryCollections.map(c => c.unreferencedIDs)).toEqual([['b']]);
      } else {
        expect(
          gcEvents().filter(event => event.name === 'store.gc.end'),
        ).toHaveLength(1);
      }
      expect(source.has('b')).toBe(dry);
      retainA.dispose();
    },
  );

  it('reports lookups and subscription reads', () => {
    createStore(true);
    write('a');
    const op = operation('a');
    const snapshot = store.lookup(op.fragment);
    expect(reads).toEqual(['lookup']);
    const callback = jest.fn();
    store.subscribe(snapshot, callback);
    write('a', 'A');
    expect(reads).toEqual(['lookup', 'subscription']);
    expect(RelayModernRecord.getValue(getRecord('a'), 'name')).toBe('A');
  });
});
