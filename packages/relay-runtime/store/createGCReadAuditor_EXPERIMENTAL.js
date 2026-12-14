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

import type {DataID} from '../util/RelayRuntimeTypes';
import type {GCObserver} from './RelayModernStore';
import type {
  LogEvent,
  LogFunction,
  Record,
  RecordSource,
  Snapshot,
} from './RelayStoreTypes';

const RelayModernRecord = require('./RelayModernRecord');
const {
  RELAY_RESOLVER_RECORD_TYPENAME,
  RELAY_RESOLVER_SNAPSHOT_KEY,
} = require('./RelayStoreUtils');
const invariant = require('invariant');

/**
 * EXPERIMENTAL diagnostic. With `observer` as the Store's
 * `gcObserver_EXPERIMENTAL` and `log` in the Store's log function, reports
 * reads of records that an eligible collection with `gcDryRun_EXPERIMENTAL`
 * would have removed, and that no observed write restored since. Diagnostics
 * ignore holds; optimistic snapshots block collection. Held findings are
 * hypothetical. Physical observations use fresh Reader traversals, including
 * resolver root fragments. Resolver-record
 * access also accounts for its saved root snapshot dependencies, not a physical
 * input reread or exact current normalization reachability.
 * Keeping records can change later reads, refetches and marking paths.
 *
 * A finding is an observation, not a proven bug: the auditor sees reads and
 * writes in the Store that keeps the records, not in a Store that removed
 * them, where a check could have fetched again.
 * - `live_resolver_promise_candidate`: a suspended render waits on a Live
 *   Resolver record that the collection would remove. Without the record,
 *   `getLiveResolverPromise` throws. The operation is not known here.
 * - `recovery_unknown`: any other read of a removed, unrestored record.
 * - `partial_restore_unverified`: writes since restored some, not all, of
 *   the record's fields. Reads are known per record, not per field.
 *
 * Findings name code only (operations, fragments, record types); they carry
 * no record IDs, arguments, variables or values.
 */
export type GCReadFinding = {
  readonly kind:
    | 'live_resolver_promise_candidate'
    | 'recovery_unknown'
    | 'partial_restore_unverified',
  readonly operation: string,
  readonly fragment: string,
  readonly readKind: 'lookup' | 'subscription' | 'liveResolverPromise',
  readonly typename: string,
  readonly pass: number,
  readonly liveResolverSuspended: boolean,
};

export type GCReadAuditorCollection = {
  readonly pass: number,
  // Non-null records, including root and resolver records but not tombstones.
  readonly totalRecords: number,
  readonly wouldCollectRecords: number,
};

export type GCReadAuditorCounts = {
  dryCollections: number,
  // Cumulative would-remove source slots across dry passes, including tombstones.
  collectedRecords: number,
  reads: number,
  readsTouchingCollected: number,
  restoredBeforeRead: number,
  // Tombstones that observed writes fully restored or deleted.
  restoredByWrites: number,
  observations: number,
  emitted: number,
  // Current sizes of the auditor's state.
  tombstones: number,
};

type Tombstone = {
  pass: number,
  isResolver: boolean,
  // For a resolver record: its root fragment snapshot at the collection. Only
  // a new one shows that the resolver was evaluated again; a read does not.
  resolverSnapshot: unknown,
  // Created by the first write that restores a field.
  restoredFields: Set<string> | null,
};

type Restoration = 'none' | 'partial' | 'full';

// Resolver records have client IDs of the form `client:<parent>:$r:<field>`;
// only those can hold a stored root fragment snapshot to expand.
const RESOLVER_ID_MARKER = ':$r:';

const ITERATOR_KEY = Symbol.iterator;

function getDataFields(record: Record): Array<string> {
  return RelayModernRecord.getFields(record).filter(
    field => field !== '__id' && field !== '__typename',
  );
}

function getResolverSnapshot(record: ?Record): unknown {
  if (
    record == null ||
    RelayModernRecord.getType(record) !== RELAY_RESOLVER_RECORD_TYPENAME
  ) {
    return undefined;
  }
  return RelayModernRecord.getValue(record, RELAY_RESOLVER_SNAPSHOT_KEY);
}

function createGCReadAuditor(options: {
  onFinding: (finding: GCReadFinding) => void,
  onCollection?: (collection: GCReadAuditorCollection) => void,
  // Deprecated: accepted for compatibility, never limits finding delivery.
  maxFindings?: number,
}): {
  observer: GCObserver,
  log: LogFunction,
  getCounts: () => GCReadAuditorCounts,
} {
  const counts: GCReadAuditorCounts = {
    collectedRecords: 0,
    dryCollections: 0,
    emitted: 0,
    observations: 0,
    reads: 0,
    readsTouchingCollected: 0,
    restoredBeforeRead: 0,
    restoredByWrites: 0,
    tombstones: 0,
  };
  const tombstones = new Map<DataID, Tombstone>();
  let passCount = 0;
  // The Store's base record source, as the dry collections report it.
  let baseSource: ?RecordSource = null;
  const optimisticFields = new Map<DataID, Set<string>>();

  function deleteTombstone(dataID: DataID, tombstone: Tombstone): void {
    tombstones.delete(dataID);
    optimisticFields.delete(dataID);
  }

  function getRestoration(
    dataID: DataID,
    tombstone: Tombstone,
    source: RecordSource,
  ): Restoration {
    const record = source.get(dataID);
    if (record == null) {
      // Deleted by a write: missing with or without the collection.
      return 'full';
    }
    if (tombstone.isResolver) {
      const snapshot = getResolverSnapshot(record);
      return snapshot != null && snapshot !== tombstone.resolverSnapshot
        ? 'full'
        : 'none';
    }
    const optimistic = optimisticFields.get(dataID);
    const restoredFields = tombstone.restoredFields;
    if (restoredFields == null && optimistic == null) {
      return 'none';
    }
    const isRestored = (field: string) =>
      restoredFields?.has(field) === true || optimistic?.has(field) === true;
    return getDataFields(record).every(isRestored) ? 'full' : 'partial';
  }

  function emit(finding: GCReadFinding): void {
    counts.observations++;
    counts.emitted++;
    options.onFinding(finding);
  }

  const observer: GCObserver = {
    onDryCollection({
      source,
      unreferencedIDs,
      totalRecords,
      wouldCollectRecords,
    }) {
      counts.dryCollections++;
      baseSource = source;
      const pass = ++passCount;
      const dataIDs = unreferencedIDs.values();
      for (
        let next = dataIDs.next();
        next.done !== true;
        next = dataIDs.next()
      ) {
        const dataID = next.value;
        counts.collectedRecords++;
        const previous = tombstones.get(dataID);
        if (previous != null) {
          if (getRestoration(dataID, previous, source) === 'none') {
            // Still removed since the earlier pass.
            continue;
          }
          deleteTombstone(dataID, previous);
        }
        const isResolver = dataID.includes(RESOLVER_ID_MARKER);
        tombstones.set(dataID, {
          isResolver,
          pass,
          resolverSnapshot: isResolver
            ? getResolverSnapshot(source.get(dataID))
            : undefined,
          restoredFields: null,
        });
      }
      const onCollection = options.onCollection;
      if (onCollection != null) {
        invariant(
          totalRecords != null && wouldCollectRecords != null,
          'GC read audit: collection callbacks require record counts from the Store.',
        );
        onCollection({pass, totalRecords, wouldCollectRecords});
      }
    },
    onLiveResolverPromise(liveStateID: DataID, source: RecordSource) {
      counts.reads++;
      const tombstone = tombstones.get(liveStateID);
      if (
        tombstone == null ||
        getRestoration(liveStateID, tombstone, source) !== 'none'
      ) {
        return;
      }
      counts.readsTouchingCollected++;
      emit({
        fragment: '',
        kind: 'live_resolver_promise_candidate',
        liveResolverSuspended: true,
        operation: '',
        pass: tombstone.pass,
        readKind: 'liveResolverPromise',
        typename: RELAY_RESOLVER_RECORD_TYPENAME,
      });
    },
    onRead(snapshot: Snapshot, readKind, source: RecordSource) {
      counts.reads++;
      if (tombstones.size === 0) {
        return;
      }
      const touched: Array<[DataID, Tombstone]> = [];
      const visited = new Set<DataID>();
      const visit = (seenRecords: Iterable<unknown>) => {
        const dataIDs = seenRecords[ITERATOR_KEY]();
        for (
          let next = dataIDs.next();
          next.done !== true;
          next = dataIDs.next()
        ) {
          const dataID = next.value;
          if (typeof dataID !== 'string' || visited.has(dataID)) {
            continue;
          }
          visited.add(dataID);
          const tombstone = tombstones.get(dataID);
          if (tombstone != null) {
            touched.push([dataID, tombstone]);
          }
          if (dataID.includes(RESOLVER_ID_MARKER)) {
            const stored = getResolverSnapshot(source.get(dataID));
            if (
              stored != null &&
              typeof stored === 'object' &&
              stored.seenRecords instanceof Set
            ) {
              visit(stored.seenRecords);
            }
          }
        }
      };
      visit(snapshot.seenRecords);
      if (touched.length === 0) {
        return;
      }
      counts.readsTouchingCollected++;
      const owner = snapshot.selector.owner;
      for (let ii = 0; ii < touched.length; ii++) {
        const [dataID, tombstone] = touched[ii];
        const restoration = getRestoration(dataID, tombstone, source);
        if (restoration === 'full') {
          counts.restoredBeforeRead++;
          continue;
        }
        const record = source.get(dataID);
        emit({
          fragment: snapshot.selector.node.name,
          kind:
            restoration === 'partial'
              ? 'partial_restore_unverified'
              : 'recovery_unknown',
          liveResolverSuspended:
            snapshot.missingLiveResolverFields?.includes(dataID) === true,
          operation: owner.node.params.name,
          pass: tombstone.pass,
          readKind,
          typename: record != null ? RelayModernRecord.getType(record) : '',
        });
      }
    },
  };

  function log(event: LogEvent): void {
    switch (event.name) {
      case 'store.publish': {
        const {source, optimistic} = event;
        const dataIDs = source.getRecordIDs();
        for (let ii = 0; ii < dataIDs.length; ii++) {
          const dataID = dataIDs[ii];
          const tombstone = tombstones.get(dataID);
          if (tombstone == null) {
            continue;
          }
          const record = source.get(dataID);
          if (record === null && !optimistic) {
            // Deleted by a write: missing with or without the collection.
            counts.restoredByWrites++;
            deleteTombstone(dataID, tombstone);
            continue;
          }
          if (record == null) {
            continue;
          }
          let fields: Set<string>;
          if (optimistic) {
            fields = optimisticFields.get(dataID) ?? new Set();
            optimisticFields.set(dataID, fields);
          } else {
            fields = tombstone.restoredFields ?? new Set();
            tombstone.restoredFields = fields;
          }
          const dataFields = getDataFields(record);
          for (let jj = 0; jj < dataFields.length; jj++) {
            const field = dataFields[jj];
            fields.add(field);
          }
          // A base record whose every field was written since the collection
          // is restored until a later collection removes it again.
          const baseRecord = baseSource?.get(dataID);
          if (
            !optimistic &&
            !tombstone.isResolver &&
            baseRecord != null &&
            getDataFields(baseRecord).every(field => fields.has(field))
          ) {
            counts.restoredByWrites++;
            deleteTombstone(dataID, tombstone);
          }
        }
        break;
      }
      case 'store.restore':
        optimisticFields.clear();
        break;
    }
  }

  return {
    getCounts: () => ({
      ...counts,
      tombstones: tombstones.size,
    }),
    log,
    observer,
  };
}

module.exports = createGCReadAuditor;
