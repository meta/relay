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

import type {GCReadFinding} from '../createGCReadAuditor_EXPERIMENTAL';
import type RelayStore from '../RelayModernStore';
import type {Snapshot} from '../RelayStoreTypes';
import typeof UserBestFriendGreetingResolver from './resolvers/UserBestFriendGreetingResolver';
import typeof UserGreetingResolver from './resolvers/UserGreetingResolver';

const RelayFeatureFlags = require('../../util/RelayFeatureFlags');
const createGCReadAuditor = require('../createGCReadAuditor_EXPERIMENTAL');
const {
  createOperationDescriptor,
} = require('../RelayModernOperationDescriptor');
const RelayModernStore = require('../RelayModernStore');
const RelayRecordSource = require('../RelayRecordSource');
const NodeQuery = require('./__generated__/RelayModernStoreGCObserverTestQuery.graphql');
const FriendQuery = require('./__generated__/RelayReaderResolverTest4Query.graphql');
const NestedQuery = require('./__generated__/RelayReaderResolverTest6Query.graphql');
const {
  best_friend_greeting,
} = require('./resolvers/UserBestFriendGreetingResolver');
const {greeting} = require('./resolvers/UserGreetingResolver');

jest.mock('./resolvers/UserBestFriendGreetingResolver', () => ({
  ...jest.requireActual<UserBestFriendGreetingResolver>(
    './resolvers/UserBestFriendGreetingResolver',
  ),
  best_friend_greeting: jest.fn(
    jest.requireActual<UserBestFriendGreetingResolver>(
      './resolvers/UserBestFriendGreetingResolver',
    ).best_friend_greeting,
  ),
}));
jest.mock('./resolvers/UserGreetingResolver', () => ({
  ...jest.requireActual<UserGreetingResolver>(
    './resolvers/UserGreetingResolver',
  ),
  greeting: jest.fn(
    jest.requireActual<UserGreetingResolver>('./resolvers/UserGreetingResolver')
      .greeting,
  ),
}));

describe.each([false, true])(
  'fresh GC read observations (optimized: %s)',
  optimized => {
    beforeEach(() => {
      RelayFeatureFlags.ENABLE_PERF_READER = optimized;
      jest.clearAllMocks();
    });
    afterEach(() => {
      RelayFeatureFlags.ENABLE_PERF_READER = false;
    });

    function setup(observe: boolean = true) {
      const source = RelayRecordSource.create({
        '1': {
          __id: '1',
          __typename: 'User',
          'friends(first:1)': {__ref: 'connection'},
          id: '1',
          name: 'Alice',
        },
        '2': {__id: '2', __typename: 'User', id: '2', name: 'Bob'},
        connection: {
          __id: 'connection',
          __typename: 'FriendsConnection',
          edges: {__refs: ['edge']},
        },
        edge: {
          __id: 'edge',
          __typename: 'FriendsConnectionEdge',
          cursor: 'cursor:2',
          node: {__ref: '2'},
        },
        'client:root': {
          __id: 'client:root',
          __typename: '__Root',
          me: {__ref: '1'},
        },
      });
      const findings: Array<GCReadFinding> = [];
      const reads: Array<{snapshot: Snapshot, kind: string}> = [];
      const auditor = createGCReadAuditor({
        onFinding: finding => {
          findings.push(finding);
        },
      });
      const store: RelayStore = new RelayModernStore(source, {
        gcObserver_EXPERIMENTAL: observe
          ? {
              ...auditor.observer,
              onRead: (snapshot, kind, readSource) => {
                expect(readSource).toBe(store.getSource());
                reads.push({snapshot, kind});
                auditor.observer.onRead(snapshot, kind, readSource);
              },
            }
          : null,
        log: auditor.log,
      });
      function collectFriend() {
        auditor.observer.onDryCollection({
          roots: new Map(),
          source,
          unreferencedIDs: new Set(['2']),
        });
        findings.length = 0;
        reads.length = 0;
      }
      function write(dataID: string, name: string) {
        store.publish(
          RelayRecordSource.create({
            [dataID]: {__id: dataID, __typename: 'User', name},
          }),
        );
        store.notify();
      }
      return {source, store, auditor, findings, reads, collectFriend, write};
    }

    it('reports saved root dependencies on a cache hit without a physical input reread', () => {
      const {store, auditor, findings, reads, collectFriend, write} = setup();
      const op = createOperationDescriptor(FriendQuery, {});
      const first = store.lookup(op.fragment);
      expect(reads.map(r => r.snapshot.selector.node.name)).toEqual([
        'UserBestFriendGreetingResolver',
        'RelayReaderResolverTest4Query',
      ]);
      expect(best_friend_greeting).toHaveBeenCalledTimes(1);
      collectFriend();
      const physicalReads = auditor.getCounts().reads;
      const cached = store.lookup(op.fragment);
      expect(cached.data).toEqual(first.data);
      expect(cached.seenRecords).toEqual(first.seenRecords);
      expect(cached.seenRecords.has('2')).toBe(false);
      expect(reads).toHaveLength(1);
      expect(auditor.getCounts().reads).toBe(physicalReads + 1);
      expect(findings).toEqual([
        expect.objectContaining({
          fragment: 'RelayReaderResolverTest4Query',
          readKind: 'lookup',
          typename: 'User',
        }),
      ]);
      expect(best_friend_greeting).toHaveBeenCalledTimes(1);
      store.lookup(op.fragment);
      expect(findings).toHaveLength(2);

      reads.length = 0;
      findings.length = 0;
      write('1', 'Alicia');
      store.lookup(op.fragment);
      expect(reads.map(r => r.snapshot.selector.node.name)).toEqual([
        'UserBestFriendGreetingResolver',
        'RelayReaderResolverTest4Query',
      ]);
      expect(findings).toEqual([
        expect.objectContaining({
          fragment: 'UserBestFriendGreetingResolver',
          readKind: 'lookup',
        }),
        expect.objectContaining({
          fragment: 'RelayReaderResolverTest4Query',
          readKind: 'lookup',
        }),
      ]);
      expect(best_friend_greeting).toHaveBeenCalledTimes(1);
    });

    it('excludes a write-restored cached dependency without re-evaluating the resolver', () => {
      const {source, store, auditor, findings, reads, collectFriend} = setup();
      const op = createOperationDescriptor(FriendQuery, {});
      store.lookup(op.fragment);
      collectFriend();
      store.publish(source);
      store.notify();
      store.lookup(op.fragment);
      expect(reads).toHaveLength(1);
      expect(findings).toEqual([]);
      expect(auditor.getCounts().restoredByWrites).toBe(1);
      expect(best_friend_greeting).toHaveBeenCalledTimes(1);
    });

    it('observes the memoized invalidation/evaluation input traversal only once', () => {
      const {store, reads, collectFriend, write} = setup();
      const op = createOperationDescriptor(FriendQuery, {});
      store.lookup(op.fragment);
      collectFriend();
      write('2', 'Bilbo');
      expect(store.lookup(op.fragment).data).toEqual({
        me: {best_friend_greeting: 'Hello, Bilbo!'},
      });
      expect(reads.map(r => r.snapshot.selector.node.name)).toEqual([
        'UserBestFriendGreetingResolver',
        'RelayReaderResolverTest4Query',
      ]);
      expect(best_friend_greeting).toHaveBeenCalledTimes(2);
    });

    it('accounts for nested cached roots once without extra traversals or evaluations', () => {
      const {store, auditor, reads, findings, collectFriend, write} = setup();
      const op = createOperationDescriptor(NestedQuery, {});
      store.lookup(op.fragment);
      expect(reads.map(r => r.snapshot.selector.node.name)).toEqual([
        'UserGreetingResolver',
        'UserBestFriendShoutedGreetingResolver',
        'RelayReaderResolverTest6Query',
      ]);
      collectFriend();
      const physicalReads = auditor.getCounts().reads;
      const observations = auditor.getCounts().observations;
      store.lookup(op.fragment);
      expect(reads).toHaveLength(1);
      expect(auditor.getCounts().reads).toBe(physicalReads + 1);
      expect(auditor.getCounts().observations).toBe(observations + 1);
      expect(findings).toEqual([
        expect.objectContaining({fragment: 'RelayReaderResolverTest6Query'}),
      ]);
      expect(greeting).toHaveBeenCalledTimes(1);
      reads.length = 0;
      write('2', 'Bilbo');
      expect(store.lookup(op.fragment).data).toEqual({
        me: {best_friend_shouted_greeting: 'HELLO, BILBO!'},
      });
      expect(reads.map(r => r.snapshot.selector.node.name)).toEqual([
        'UserGreetingResolver',
        'UserBestFriendShoutedGreetingResolver',
        'RelayReaderResolverTest6Query',
      ]);
      expect(greeting).toHaveBeenCalledTimes(2);
    });

    it('observes fresh subscription backups, not reuse of a saved snapshot', () => {
      const {store, reads} = setup();
      store.publish(
        RelayRecordSource.create({
          'client:root': {
            __id: 'client:root',
            __typename: '__Root',
            'node(id:"1")': {__ref: '1'},
          },
        }),
      );
      store.notify();
      const op = createOperationDescriptor(NodeQuery, {id: '1'});
      const callback = jest.fn();
      const subscription = store.subscribe(store.lookup(op.fragment), callback);
      reads.length = 0;
      store.snapshot();
      expect(reads).toEqual([]);
      store.publish(
        RelayRecordSource.create({
          '1': {__id: '1', __typename: 'Page'},
        }),
      );
      store.notify();
      expect(reads).toHaveLength(1);
      expect(reads[0].kind).toBe('subscription');
      expect(callback).toHaveBeenCalledTimes(1);
      reads.length = 0;
      store.restore();
      expect(reads).toEqual([]);
      store.snapshot();
      expect(reads).toHaveLength(1);
      expect(reads[0].kind).toBe('subscription');
      reads.length = 0;
      store.notify();
      expect(reads).toEqual([]);
      expect(callback).toHaveBeenCalledTimes(2);
      store.restore();
      subscription.dispose();
    });

    it('keeps observer-off public snapshots and resolver evaluation behavior unchanged', () => {
      const off = setup(false);
      const op = createOperationDescriptor(NestedQuery, {});
      const withoutObserver = off.store.lookup(op.fragment);
      expect(off.reads).toEqual([]);
      expect(greeting).toHaveBeenCalledTimes(1);
      off.store.lookup(op.fragment);
      expect(greeting).toHaveBeenCalledTimes(1);
      const on = setup();
      const observed = on.store.lookup(op.fragment);
      expect(observed).toEqual(withoutObserver);
      expect(Object.keys(observed).sort()).toEqual(
        Object.keys(withoutObserver).sort(),
      );
      expect(on.reads).toHaveLength(3);
    });
  },
);
