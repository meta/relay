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

import type {useFragmentModuleLoadedAfterPayloadTest_name$key} from './__generated__/useFragmentModuleLoadedAfterPayloadTest_name.graphql';
import type {
  NormalizationRootNode,
  NormalizationSplitOperation,
} from 'relay-runtime/util/NormalizationNode';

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
  query useFragmentModuleLoadedAfterPayloadTestQuery($id: ID!) {
    node(id: $id) {
      ... on User {
        nameRenderer @match {
          ...useFragmentModuleLoadedAfterPayloadTest_name
            @module(name: "PlainUserNameRenderer.react")
        }
      }
    }
  }
`;

const Fragment = graphql`
  fragment useFragmentModuleLoadedAfterPayloadTest_name on PlainUserNameRenderer {
    plaintext
  }
`;

component Name(name: useFragmentModuleLoadedAfterPayloadTest_name$key) {
  const data = useFragment(Fragment, name);
  return data.plaintext;
}

component App() {
  const data = useLazyLoadQuery(Query, {id: '1'});
  const nameRenderer = data.node?.nameRenderer;
  return nameRenderer == null ? (
    'none'
  ) : (
    <React.Suspense fallback="Name fallback">
      <Name name={nameRenderer} />
    </React.Suspense>
  );
}

describe.each([false, true])(
  'useFragment reading `@module` data that arrives after its payload (ENABLE_ACTIVITY_COMPATIBILITY=%p)',
  activityCompatibility => {
    const originalActivityCompatibility =
      RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY;
    const originalDisableWake =
      RelayFeatureFlags.DISABLE_SUSPENDED_FRAGMENT_SNAPSHOT_WAKE;

    beforeEach(() => {
      RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY = activityCompatibility;
    });

    afterEach(() => {
      RelayFeatureFlags.ENABLE_ACTIVITY_COMPATIBILITY =
        originalActivityCompatibility;
      RelayFeatureFlags.DISABLE_SUSPENDED_FRAGMENT_SNAPSHOT_WAKE =
        originalDisableWake;
    });

    // Renders the query, sends its payload and then the module's
    // normalization, leaving the request open.
    async function renderAndLoadModule() {
      let resolveLoad: ?(normalization: NormalizationSplitOperation) => void =
        null;
      const operationLoader = {
        get: (_reference: unknown): ?NormalizationRootNode => null,
        load: (_reference: unknown): Promise<NormalizationSplitOperation> =>
          new Promise(resolve => {
            resolveLoad = resolve;
          }),
      };
      const environment = createMockEnvironment({operationLoader});
      let renderer;
      await act(() => {
        renderer = create(
          <ReactRelayContext.Provider value={{environment}}>
            <React.Suspense fallback="Query fallback">
              <App />
            </React.Suspense>
          </ReactRelayContext.Provider>,
        );
      });
      expect(renderer?.toJSON()).toBe('Query fallback');

      await act(() => {
        environment.mock.nextValue(Query, {
          data: {
            node: {
              __typename: 'User',
              id: '1',
              nameRenderer: {
                __typename: 'PlainUserNameRenderer',
                __module_component_useFragmentModuleLoadedAfterPayloadTestQuery:
                  'PlainUserNameRenderer.react',
                __module_operation_useFragmentModuleLoadedAfterPayloadTestQuery:
                  'useFragmentModuleLoadedAfterPayloadTest_name$normalization.graphql',
                plaintext: 'Ada',
              },
            },
          },
        });
      });
      // The module's data is normalized only once the loader has its
      // normalization; its reader waits for it.
      expect(renderer?.toJSON()).toBe('Name fallback');

      // The executor publishes it then, with no new response.
      await act(async () => {
        resolveLoad?.(
          require('./__generated__/useFragmentModuleLoadedAfterPayloadTest_name$normalization.graphql'),
        );
        await Promise.resolve();
      });
      expect(
        environment.isRequestActive(
          environment.mock.getMostRecentOperation().request.identifier,
        ),
      ).toBe(true);
      return {environment, renderer};
    }

    it('renders once the data is published, while the request stays open', async () => {
      const {renderer} = await renderAndLoadModule();
      expect(renderer?.toJSON()).toBe('Ada');
    });

    it('waits for the request with DISABLE_SUSPENDED_FRAGMENT_SNAPSHOT_WAKE', async () => {
      RelayFeatureFlags.DISABLE_SUSPENDED_FRAGMENT_SNAPSHOT_WAKE = true;
      const {environment, renderer} = await renderAndLoadModule();
      expect(renderer?.toJSON()).toBe('Name fallback');

      await act(() => {
        environment.mock.complete(Query);
      });
      expect(renderer?.toJSON()).toBe('Ada');
    });
  },
);
