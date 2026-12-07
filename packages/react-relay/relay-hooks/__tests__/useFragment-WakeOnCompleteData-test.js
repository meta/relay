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

import type {useFragmentWakeOnCompleteDataTest_user$key} from './__generated__/useFragmentWakeOnCompleteDataTest_user.graphql';
import type {useFragmentWakeOnCompleteDataTest_users$key} from './__generated__/useFragmentWakeOnCompleteDataTest_users.graphql';
import type {RelayMockEnvironment} from 'relay-test-utils/RelayModernMockEnvironment';

const ReactRelayContext = require('../../ReactRelayContext');
const useFragment = require('../useFragment');
const useLazyLoadQuery = require('../useLazyLoadQuery');
const React = require('react');
const {act, create} = require('react-test-renderer');
const {graphql} = require('relay-runtime');
const RelayFeatureFlags = require('relay-runtime/util/RelayFeatureFlags');
const {createMockEnvironment} = require('relay-test-utils');
const {disallowWarnings} = require('relay-test-utils-internal');

disallowWarnings();

const Query = graphql`
  query useFragmentWakeOnCompleteDataTestQuery {
    me {
      ...useFragmentWakeOnCompleteDataTest_user
      friends(first: 2) {
        edges {
          node {
            ...useFragmentWakeOnCompleteDataTest_users
          }
        }
      }
    }
  }
`;

const UserFragment = graphql`
  fragment useFragmentWakeOnCompleteDataTest_user on User {
    name
    username
  }
`;

const UsersFragment = graphql`
  fragment useFragmentWakeOnCompleteDataTest_users on User
  @relay(plural: true) {
    name
  }
`;

let readerRenders = 0;

component UserName(user: useFragmentWakeOnCompleteDataTest_user$key) {
  readerRenders++;
  const data = useFragment(UserFragment, user);
  return `${data.name ?? ''} ${data.username ?? ''}`;
}

component UserNames(users: useFragmentWakeOnCompleteDataTest_users$key) {
  readerRenders++;
  const data = useFragment(UsersFragment, users);
  return data.map(user => user.name).join(', ');
}

component App(plural: boolean, showReader: boolean) {
  const me = useLazyLoadQuery(Query, {}).me;
  if (!showReader || me == null) {
    return 'hidden';
  }
  const friends = (me.friends?.edges ?? [])
    .map(edge => edge?.node)
    .filter(Boolean);
  return (
    <React.Suspense fallback="Reader fallback">
      {plural ? <UserNames users={friends} /> : <UserName user={me} />}
    </React.Suspense>
  );
}

function setUserField(
  environment: RelayMockEnvironment,
  id: string,
  field: string,
  value: ?string,
) {
  environment.commitUpdate(store => {
    store.get(id)?.setValue(value, field);
  });
}

describe.each([false, true])(
  'useFragment suspended on an active request (ENABLE_ACTIVITY_COMPATIBILITY=%p)',
  activityCompatibility => {
    const originalActivityCompatibility =
      RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY;

    beforeEach(() => {
      RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY = activityCompatibility;
    });

    afterEach(() => {
      RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY =
        originalActivityCompatibility;
    });

    // Sends the query's first payload, removes the fields the reader reads
    // from the Store and then mounts the reader, which suspends on the open
    // request.
    async function renderSuspendedReader(
      plural: boolean,
      idsMissingName: ReadonlyArray<string> = ['1', '2', '3'],
    ) {
      const environment = createMockEnvironment();
      const element = (showReader: boolean) => (
        <ReactRelayContext.Provider value={{environment}}>
          <React.Suspense fallback="Query fallback">
            <App plural={plural} showReader={showReader} />
          </React.Suspense>
        </ReactRelayContext.Provider>
      );
      let renderer;
      await act(() => {
        renderer = create(element(false));
      });
      await act(() => {
        environment.mock.nextValue(Query, {
          data: {
            me: {
              id: '1',
              name: 'Ada',
              username: 'ada',
              friends: {
                edges: [
                  {node: {id: '2', name: 'Bo'}},
                  {node: {id: '3', name: 'Cy'}},
                ],
              },
            },
          },
        });
      });
      expect(renderer?.toJSON()).toBe('hidden');

      await act(() => {
        for (const id of idsMissingName) {
          setUserField(environment, id, 'name', undefined);
        }
        setUserField(environment, '1', 'username', undefined);
      });
      await act(() => {
        renderer?.update(element(true));
      });
      expect(renderer?.toJSON()).toBe('Reader fallback');
      return {environment, renderer};
    }

    it('does not render again while its data changes but is still missing', async () => {
      const {environment, renderer} = await renderSuspendedReader(false);
      const rendersBefore = readerRenders;

      await act(() => {
        setUserField(environment, '1', 'name', 'Ada');
      });
      expect(readerRenders).toBe(rendersBefore);
      expect(renderer?.toJSON()).toBe('Reader fallback');

      await act(() => {
        setUserField(environment, '1', 'username', 'ada');
      });
      expect(
        environment.isRequestActive(
          environment.mock.getMostRecentOperation().request.identifier,
        ),
      ).toBe(true);
      expect(renderer?.toJSON()).toBe('Ada ada');
    });

    it('wakes a plural reader when one of its items is complete', async () => {
      const {environment, renderer} = await renderSuspendedReader(true);
      const rendersBefore = readerRenders;

      // The reader renders again and suspends again, since the other item
      // is still missing.
      await act(() => {
        setUserField(environment, '2', 'name', 'Bo');
      });
      expect(readerRenders).toBeGreaterThan(rendersBefore);
      expect(renderer?.toJSON()).toBe('Reader fallback');

      await act(() => {
        setUserField(environment, '3', 'name', 'Cy');
      });
      expect(renderer?.toJSON()).toBe('Bo, Cy');
    });

    it('does not wake a plural reader when an item that is already complete changes', async () => {
      const {environment, renderer} = await renderSuspendedReader(true, ['2']);
      const rendersBefore = readerRenders;

      await act(() => {
        setUserField(environment, '3', 'name', 'Cyrus');
      });
      expect(readerRenders).toBe(rendersBefore);
      expect(renderer?.toJSON()).toBe('Reader fallback');

      await act(() => {
        setUserField(environment, '2', 'name', 'Bo');
      });
      expect(renderer?.toJSON()).toBe('Bo, Cyrus');
    });
  },
);
