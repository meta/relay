/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type {GCObserver} from './RelayModernStore';
import type {LogFunction} from './RelayStoreTypes';

export interface GCReadFinding {
    readonly kind:
        | 'live_resolver_promise_candidate'
        | 'recovery_unknown'
        | 'partial_restore_unverified';
    readonly operation: string;
    readonly fragment: string;
    readonly readKind: 'lookup' | 'subscription' | 'liveResolverPromise';
    readonly typename: string;
    readonly pass: number;
    readonly liveResolverSuspended: boolean;
}

export interface GCReadAuditorCollection {
    readonly pass: number;
    /** Non-null root, resolver and data records, excluding tombstone-only slots. */
    readonly totalRecords: number;
    readonly wouldCollectRecords: number;
}

export interface GCReadAuditorCounts {
    dryCollections: number;
    /** Cumulative would-remove source slots across dry passes, including tombstones. */
    collectedRecords: number;
    reads: number;
    readsTouchingCollected: number;
    restoredBeforeRead: number;
    restoredByWrites: number;
    observations: number;
    emitted: number;
    tombstones: number;
}

/**
 * EXPERIMENTAL diagnostic: with the Store's `gcDryRun_EXPERIMENTAL: true`,
 * reports reads of records that an eligible collection would have removed,
 * and that no observed write restored since. Dry diagnostics ignore holds;
 * optimistic snapshots block collection. Finding callbacks have no delivery limit.
 */
export function createGCReadAuditor(options: {
    onFinding: (finding: GCReadFinding) => void;
    onCollection?: (collection: GCReadAuditorCollection) => void;
    /** @deprecated Accepted for compatibility; never limits finding delivery. */
    maxFindings?: number;
}): {
    observer: GCObserver;
    log: LogFunction;
    getCounts: () => GCReadAuditorCounts;
};
