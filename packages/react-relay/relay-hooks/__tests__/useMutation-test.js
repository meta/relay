/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow
 * @format
 * @oncall relay
 * @jest-environment jsdom
 */

'use strict';

import type {RelayMockEnvironment} from '../../../relay-test-utils/RelayModernMockEnvironment';
import type {
  useMutationTest1Mutation$data,
  useMutationTest1Mutation$variables,
} from './__generated__/useMutationTest1Mutation.graphql';
import type {
  CommitMutationConfig,
  Disposable,
  IEnvironment,
  PayloadData,
  PayloadError,
} from 'relay-runtime';
import type {Mutation} from 'relay-runtime/util/RelayRuntimeTypes';

const RelayEnvironmentProvider = require('../RelayEnvironmentProvider');
const useMutation = require('../useMutation');
const ReactTestingLibrary = require('@testing-library/react');
const React = require('react');
const {createOperationDescriptor, graphql} = require('relay-runtime');
const {
  MockPayloadGenerator,
  createMockEnvironment,
} = require('relay-test-utils');

const {useState, useMemo} = React;
let environment;
let render;
let setEnvironment;
let setMutation;
let commit;
let isInFlightFn;
let CommentCreateMutation;
let disposable;
let instance;

const data = {
  data: {
    commentCreate: {
      feedbackCommentEdge: {
        __typename: 'CommentsEdge',
        cursor: '<cursor>',
        node: {
          body: {
            text: '<text>',
          },
          id: '<id>',
        },
      },
    },
  },
};

const variables = {
  input: {
    commentId: '<id>',
  },
};

beforeEach(() => {
  environment = createMockEnvironment();
  isInFlightFn = jest.fn<[boolean], unknown>();

  CommentCreateMutation = graphql`
    mutation useMutationTest1Mutation($input: CommentCreateInput) {
      commentCreate(input: $input) {
        feedbackCommentEdge {
          cursor
          node {
            id
            body {
              text
            }
          }
        }
      }
    }
  `;

  function Renderer({
    initialMutation,
    commitInRender,
  }: {
    commitInRender: boolean,
    initialMutation: Mutation<
      useMutationTest1Mutation$variables,
      useMutationTest1Mutation$data,
    >,
  }) {
    const [mutation, setMutationFn] = useState(initialMutation);
    setMutation = setMutationFn;
    const [commitFn, isMutationInFlight] = useMutation(mutation);
    commit = async (config: any) =>
      await ReactTestingLibrary.act(() => {
        disposable = commitFn(config);
      });
    if (commitInRender) {
      void (
        // `commitInRender` never changes in the test
        // eslint-disable-next-line react-hooks/rules-of-hooks
        useMemo(async () => {
          await commit({variables});
        }, [])
      );
    }
    isInFlightFn(isMutationInFlight);
    return null;
  }

  function Container(props: {
    commitInRender: boolean,
    environment: RelayMockEnvironment,
    mutation: Mutation<
      useMutationTest1Mutation$variables,
      useMutationTest1Mutation$data,
    >,
  }) {
    const [env, setEnv] = useState(props.environment);
    setEnvironment = setEnv;
    return (
      <RelayEnvironmentProvider environment={env}>
        <Renderer
          initialMutation={props.mutation}
          commitInRender={props.commitInRender}
        />
      </RelayEnvironmentProvider>
    );
  }

  render = async function (
    env: RelayMockEnvironment,
    mutation: Mutation<
      useMutationTest1Mutation$variables,
      useMutationTest1Mutation$data,
    >,
    commitInRender: boolean = false,
  ) {
    await ReactTestingLibrary.act(() => {
      instance = ReactTestingLibrary.render(
        <Container
          environment={env}
          mutation={mutation}
          commitInRender={commitInRender}
        />,
      );
    });
  };
});

it('returns correct in-flight state when the mutation is inflight and completes', async () => {
  await render(environment, CommentCreateMutation);
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(false);

  isInFlightFn.mockClear();
  await commit({variables});
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(true);

  isInFlightFn.mockClear();
  const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
    .operation;
  await ReactTestingLibrary.act(() =>
    environment.mock.resolve(operation, data),
  );
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(false);
});

it('returns correct in-flight state when commit called inside render', async () => {
  await render(environment, CommentCreateMutation, true);
  expect(isInFlightFn).toBeCalledTimes(2);
  expect(isInFlightFn).toHaveBeenNthCalledWith(2, true);
  isInFlightFn.mockClear();
  const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
    .operation;
  await ReactTestingLibrary.act(() =>
    environment.mock.resolve(operation, data),
  );
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toHaveBeenCalledWith(false);
});

it('returns correct in-flight state when mutation resolves immediately', async () => {
  await render(environment, CommentCreateMutation);
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(false);

  isInFlightFn.mockClear();
  // set up a resolver that will immediately resolve the mutation
  environment.mock.queueOperationResolver(operation =>
    MockPayloadGenerator.generate(operation),
  );
  await ReactTestingLibrary.act(async () => {
    await commit({variables});
  });
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(false);
});

describe('synchronous settlement and commitMutationFn edge cases', () => {
  const emptyResponse: useMutationTest1Mutation$data = {commentCreate: null};
  const emptyVariables: useMutationTest1Mutation$variables = {};

  const renderWithCommitMutationFn = async (
    env: RelayMockEnvironment,
    commitMutationFn: (
      environment: IEnvironment,
      config: CommitMutationConfig<
        useMutationTest1Mutation$variables,
        useMutationTest1Mutation$data,
        {...},
      >,
    ) => Disposable,
  ) => {
    let commitFn;
    function CustomRenderer() {
      const [c, isMutationInFlight] = useMutation(
        CommentCreateMutation,
        commitMutationFn,
      );
      commitFn = c;
      isInFlightFn(isMutationInFlight);
      return null;
    }

    await ReactTestingLibrary.act(() => {
      instance = ReactTestingLibrary.render(
        <RelayEnvironmentProvider environment={env}>
          <CustomRenderer />
        </RelayEnvironmentProvider>,
      );
    });

    if (commitFn == null) {
      throw new Error('Expected commitFn to be initialized');
    }
    return commitFn;
  };

  it('returns false across consecutive mutations that resolve immediately', async () => {
    await render(environment, CommentCreateMutation);
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    isInFlightFn.mockClear();
    environment.mock.queueOperationResolver(operation =>
      MockPayloadGenerator.generate(operation),
    );
    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    isInFlightFn.mockClear();
    environment.mock.queueOperationResolver(operation =>
      MockPayloadGenerator.generate(operation),
    );
    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);
  });

  it('returns false when an async mutation completes after an immediate resolution', async () => {
    await render(environment, CommentCreateMutation);

    environment.mock.queueOperationResolver(operation =>
      MockPayloadGenerator.generate(operation),
    );
    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    isInFlightFn.mockClear();
    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    isInFlightFn.mockClear();
    const operation = environment.executeMutation.mock.calls[1][0].operation;
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(operation, data),
    );
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });

  it('tracks an in-flight async mutation across an immediate resolution', async () => {
    await render(environment, CommentCreateMutation);

    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);
    const asyncOperation =
      environment.executeMutation.mock.calls[0][0].operation;

    environment.mock.queueOperationResolver(operation =>
      MockPayloadGenerator.generate(operation),
    );
    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(asyncOperation, data),
    );
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });

  it('returns false when a subsequent mutation completes after a synchronous error', async () => {
    const onError = jest.fn<ReadonlyArray<unknown>, unknown>();
    await render(environment, CommentCreateMutation);

    environment.mock.queueOperationResolver(() => new Error('sync error'));
    await commit({onError, variables});
    expect(onError).toBeCalledTimes(1);
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    isInFlightFn.mockClear();
    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    isInFlightFn.mockClear();
    const operation = environment.executeMutation.mock.calls[1][0].operation;
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(operation, data),
    );
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });

  it('returns false when a subsequent mutation completes after a synchronous unsubscribe', async () => {
    let completeSecond;
    let callCount = 0;
    const commitFn = await renderWithCommitMutationFn(
      environment,
      (_env, config) => {
        callCount += 1;
        if (callCount === 1) {
          config.onUnsubscribe?.();
        } else {
          completeSecond = () => config.onCompleted?.(emptyResponse, null);
        }
        return {dispose: () => {}};
      },
    );

    const onUnsubscribe = jest.fn<[], void>();
    await ReactTestingLibrary.act(() => {
      commitFn({onUnsubscribe, variables: emptyVariables});
    });
    expect(onUnsubscribe).toBeCalledTimes(1);
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      commitFn({variables: emptyVariables});
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      completeSecond?.();
    });
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });

  it('restores in-flight state when commitMutationFn throws synchronously', async () => {
    const syncError = new Error('commit failed');
    let shouldThrow = true;
    const completions: Array<() => void> = [];
    const commitFn = await renderWithCommitMutationFn(
      environment,
      (_env, config) => {
        if (shouldThrow) {
          throw syncError;
        }
        completions.push(() => config.onCompleted?.(emptyResponse, null));
        return {dispose: () => {}};
      },
    );

    let caughtError;
    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      try {
        commitFn({variables: emptyVariables});
      } catch (error) {
        caughtError = error;
      }
    });
    expect(caughtError).toBe(syncError);
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    // Start an async mutation, then throw synchronously on a second commit.
    shouldThrow = false;
    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      commitFn({variables: emptyVariables});
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    shouldThrow = true;
    caughtError = null;
    await ReactTestingLibrary.act(() => {
      try {
        commitFn({variables: emptyVariables});
      } catch (error) {
        caughtError = error;
      }
    });
    expect(caughtError).toBe(syncError);
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    // Completing the async mutation returns isInFlight to false (no leaked entry).
    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      completions[0]();
    });
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });

  it('does not leak into the active set when a stale commit throws synchronously', async () => {
    const syncError = new Error('stale commit failed');
    const newEnv = createMockEnvironment();
    let shouldThrow = true;
    let completeActive;
    let latestCommit;
    let setEnv;
    const commitMutationFn = (
      _env: IEnvironment,
      config: CommitMutationConfig<
        useMutationTest1Mutation$variables,
        useMutationTest1Mutation$data,
        {...},
      >,
    ): Disposable => {
      if (shouldThrow) {
        throw syncError;
      }
      completeActive = () => config.onCompleted?.(emptyResponse, null);
      return {dispose: () => {}};
    };

    function SwitchableRenderer() {
      const [c, isMutationInFlight] = useMutation(
        CommentCreateMutation,
        commitMutationFn,
      );
      latestCommit = c;
      isInFlightFn(isMutationInFlight);
      return null;
    }

    function Wrapper() {
      const [env, setEnvFn] = useState(environment);
      setEnv = setEnvFn;
      return (
        <RelayEnvironmentProvider environment={env}>
          <SwitchableRenderer />
        </RelayEnvironmentProvider>
      );
    }

    await ReactTestingLibrary.act(() => {
      instance = ReactTestingLibrary.render(<Wrapper />);
    });
    const staleCommit = latestCommit;
    if (staleCommit == null) {
      throw new Error('Expected staleCommit to be initialized');
    }

    await ReactTestingLibrary.act(() => {
      setEnv?.(newEnv);
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    let caughtError;
    await ReactTestingLibrary.act(() => {
      try {
        staleCommit({variables: emptyVariables});
      } catch (error) {
        caughtError = error;
      }
    });
    expect(caughtError).toBe(syncError);
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    shouldThrow = false;
    await ReactTestingLibrary.act(() => {
      latestCommit?.({variables: emptyVariables});
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      completeActive?.();
    });
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });

  it('does not leak into the active set when a stale commit settles synchronously', async () => {
    const newEnv = createMockEnvironment();
    let resolveSynchronously = true;
    let completeActive;
    let latestCommit;
    let setEnv;
    const commitMutationFn = (
      _env: IEnvironment,
      config: CommitMutationConfig<
        useMutationTest1Mutation$variables,
        useMutationTest1Mutation$data,
        {...},
      >,
    ): Disposable => {
      if (resolveSynchronously) {
        config.onCompleted?.(emptyResponse, null);
      } else {
        completeActive = () => config.onCompleted?.(emptyResponse, null);
      }
      return {dispose: () => {}};
    };

    function SwitchableRenderer() {
      const [c, isMutationInFlight] = useMutation(
        CommentCreateMutation,
        commitMutationFn,
      );
      latestCommit = c;
      isInFlightFn(isMutationInFlight);
      return null;
    }

    function Wrapper() {
      const [env, setEnvFn] = useState(environment);
      setEnv = setEnvFn;
      return (
        <RelayEnvironmentProvider environment={env}>
          <SwitchableRenderer />
        </RelayEnvironmentProvider>
      );
    }

    await ReactTestingLibrary.act(() => {
      instance = ReactTestingLibrary.render(<Wrapper />);
    });
    const staleCommit = latestCommit;
    if (staleCommit == null) {
      throw new Error('Expected staleCommit to be initialized');
    }

    await ReactTestingLibrary.act(() => {
      setEnv?.(newEnv);
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    await ReactTestingLibrary.act(() => {
      staleCommit({variables: emptyVariables});
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    resolveSynchronously = false;
    await ReactTestingLibrary.act(() => {
      latestCommit?.({variables: emptyVariables});
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      completeActive?.();
    });
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });

  it('keeps isInFlight true if a synchronous onCompleted starts an async mutation and throws', async () => {
    const callbackError = new Error('onCompleted failed');
    let completeSecond;
    let callCount = 0;
    const commitFn = await renderWithCommitMutationFn(
      environment,
      (_env, config) => {
        callCount += 1;
        if (callCount === 1) {
          config.onCompleted?.(emptyResponse, null);
        } else {
          completeSecond = () => config.onCompleted?.(emptyResponse, null);
        }
        return {dispose: () => {}};
      },
    );

    let caughtError;
    await ReactTestingLibrary.act(() => {
      try {
        commitFn({
          onCompleted: () => {
            commitFn({variables: emptyVariables});
            throw callbackError;
          },
          variables: emptyVariables,
        });
      } catch (error) {
        caughtError = error;
      }
    });
    expect(caughtError).toBe(callbackError);
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      completeSecond?.();
    });
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });

  it('tracks concurrent mutations separately when commitMutationFn returns a shared disposable', async () => {
    const sharedDisposable = {dispose: () => {}};
    const completions: Array<() => void> = [];
    const commitFn = await renderWithCommitMutationFn(
      environment,
      (_env, config) => {
        completions.push(() => config.onCompleted?.(emptyResponse, null));
        return sharedDisposable;
      },
    );

    await ReactTestingLibrary.act(() => {
      commitFn({variables: emptyVariables});
      commitFn({variables: emptyVariables});
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    await ReactTestingLibrary.act(() => {
      completions[0]();
    });
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      completions[1]();
    });
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });
});

it('returns correct in-flight state when the mutation is disposed', async () => {
  await render(environment, CommentCreateMutation);
  isInFlightFn.mockClear();
  await commit({variables});
  expect(isInFlightFn).toBeCalledWith(true);

  isInFlightFn.mockClear();
  expect(disposable).not.toBe(null);
  await ReactTestingLibrary.act(() => disposable && disposable.dispose());
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(false);
});

it('returns in-flight state that tracks all in-flight mutations', async () => {
  await render(environment, CommentCreateMutation);
  await commit({variables});
  expect(environment.executeMutation).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(true);

  await commit({
    variables: {
      input: {
        commentId: '<new-id-1>',
      },
    },
  });
  expect(environment.executeMutation).toBeCalledTimes(2);

  await commit({
    variables: {
      input: {
        commentId: '<new-id-2>',
      },
    },
  });
  expect(environment.executeMutation).toBeCalledTimes(3);

  isInFlightFn.mockClear();
  const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
    .operation;
  await ReactTestingLibrary.act(() =>
    environment.mock.resolve(operation, data),
  );
  expect(isInFlightFn).toBeCalledTimes(0);

  isInFlightFn.mockClear();

  const operation2 = jest.mocked(environment.executeMutation).mock.calls[1][0]
    .operation;
  await ReactTestingLibrary.act(() =>
    environment.mock.resolve(operation2, {
      data: {
        commentCreate: {
          feedbackCommentEdge: {
            __typename: 'CommentsEdge',
            cursor: '<cursor>',
            node: {
              body: {
                text: '<text>',
              },
              id: '<new-id-1>',
            },
          },
        },
      },
    }),
  );
  expect(isInFlightFn).toBeCalledTimes(0);

  isInFlightFn.mockClear();
  const operation3 = jest.mocked(environment.executeMutation).mock.calls[2][0]
    .operation;
  await ReactTestingLibrary.act(() =>
    environment.mock.resolve(operation3, {
      data: {
        commentCreate: {
          feedbackCommentEdge: {
            __typename: 'CommentsEdge',
            cursor: '<cursor>',
            node: {
              body: {
                text: '<text>',
              },
              id: '<new-id-2>',
            },
          },
        },
      },
    }),
  );
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(false);
});

it('returns in-flight state that tracks all current mutations when disposed or errored', async () => {
  await render(environment, CommentCreateMutation);
  await commit({variables});
  const disposable1 = disposable;
  await commit({
    variables: {
      input: {
        commentId: '<new-id-1>',
      },
    },
  });
  const disposable2 = disposable;
  await commit({
    variables: {
      input: {
        commentId: '<new-id-2>',
      },
    },
  });

  isInFlightFn.mockClear();
  await ReactTestingLibrary.act(() => disposable1.dispose());
  expect(isInFlightFn).toBeCalledTimes(0);
  const operation3 = jest.mocked(environment.executeMutation).mock.calls[2][0]
    .operation;
  await ReactTestingLibrary.act(() =>
    environment.mock.reject(operation3, new Error('test')),
  );
  expect(isInFlightFn).toBeCalledTimes(0);
  await ReactTestingLibrary.act(() => disposable2.dispose());
  expect(isInFlightFn).toBeCalledTimes(1);
  expect(isInFlightFn).toBeCalledWith(false);
});

it('calls onCompleted when mutation responses contains server errors', async () => {
  const onError = jest.fn<ReadonlyArray<unknown>, unknown>();
  const onCompleted = jest.fn<ReadonlyArray<unknown>, unknown>();
  await render(environment, CommentCreateMutation);
  await commit({onCompleted, onError, variables});
  const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
    .operation;

  isInFlightFn.mockClear();
  await ReactTestingLibrary.act(() =>
    environment.mock.resolve(operation, {
      data: data.data as PayloadData,
      errors: [
        {
          message: '<error0>',
        },
        {
          message: '<error1>',
        },
      ] as Array<PayloadError>,
    }),
  );
  expect(onError).toBeCalledTimes(0);
  expect(onCompleted).toBeCalledTimes(1);
  expect(onCompleted).toBeCalledWith(
    {
      commentCreate: {
        feedbackCommentEdge: {
          cursor: '<cursor>',
          node: {body: {text: '<text>'}, id: '<id>'},
        },
      },
    },
    [
      {
        message: '<error0>',
      },
      {
        message: '<error1>',
      },
    ],
  );
  expect(isInFlightFn).toBeCalledWith(false);
});
it('calls onError when mutation errors in commitMutation', async () => {
  const onError = jest.fn<ReadonlyArray<unknown>, unknown>();
  const onCompleted = jest.fn<ReadonlyArray<unknown>, unknown>();
  const throwingUpdater = () => {
    throw new Error('<error0>');
  };
  await render(environment, CommentCreateMutation);
  await commit({onCompleted, onError, updater: throwingUpdater, variables});

  isInFlightFn.mockClear();
  const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
    .operation;
  await ReactTestingLibrary.act(() =>
    environment.mock.resolve(operation, data),
  );
  expect(onError).toBeCalledTimes(1);
  expect(onError).toBeCalledWith(new Error('<error0>'));
  expect(onCompleted).toBeCalledTimes(0);
  expect(isInFlightFn).toBeCalledWith(false);
});

it('calls onComplete when mutation successfully resolved', async () => {
  const onError = jest.fn<ReadonlyArray<unknown>, unknown>();
  const onCompleted = jest.fn<ReadonlyArray<unknown>, unknown>();
  await render(environment, CommentCreateMutation);
  await commit({onCompleted, onError, variables});

  isInFlightFn.mockClear();
  const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
    .operation;
  await ReactTestingLibrary.act(() =>
    environment.mock.resolve(operation, data),
  );
  expect(onError).toBeCalledTimes(0);
  expect(onCompleted).toBeCalledTimes(1);
  expect(onCompleted).toBeCalledWith(
    {
      commentCreate: {
        feedbackCommentEdge: {
          cursor: '<cursor>',
          node: {
            body: {
              text: '<text>',
            },
            id: '<id>',
          },
        },
      },
    },
    null,
  );
  expect(isInFlightFn).toBeCalledWith(false);
});

describe('change useMutation input', () => {
  let newEnv;
  let CommentCreateMutation2;

  beforeEach(() => {
    newEnv = createMockEnvironment();
    CommentCreateMutation2 = graphql`
      mutation useMutationTest2Mutation($input: CommentCreateInput) {
        commentCreate(input: $input) {
          feedbackCommentEdge {
            cursor
            node {
              id
              body {
                text
              }
            }
          }
        }
      }
    `;
  });

  it('resets in-flight state when the environment changes', async () => {
    await render(environment, CommentCreateMutation);
    isInFlightFn.mockClear();
    await commit({variables});
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(true);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => setEnvironment(newEnv));
    expect(isInFlightFn).toBeCalledTimes(2);
    expect(isInFlightFn).toHaveBeenNthCalledWith(2, false);

    isInFlightFn.mockClear();
    const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
      .operation;
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(operation, data),
    );
    expect(isInFlightFn).toBeCalledTimes(0);
  });

  it('can fetch from the new environment when the environment changes', async () => {
    await render(environment, CommentCreateMutation);
    isInFlightFn.mockClear();
    await commit({variables});
    expect(environment.executeMutation).toBeCalledTimes(1);

    await ReactTestingLibrary.act(() => setEnvironment(newEnv));
    await commit({variables});
    expect(newEnv.executeMutation).toBeCalledTimes(1);
  });

  it('resets in-flight state when mutation operation changes', async () => {
    await render(environment, CommentCreateMutation);
    await commit({variables});

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => setMutation(CommentCreateMutation2));
    expect(isInFlightFn).toBeCalledTimes(2);
    expect(isInFlightFn).toHaveBeenNthCalledWith(2, false);

    isInFlightFn.mockClear();
    const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
      .operation;
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(operation, data),
    );
    expect(isInFlightFn).toBeCalledTimes(0);
  });

  it('can fetch use the new query when the query changes', async () => {
    await render(environment, CommentCreateMutation);
    await commit({variables});

    await ReactTestingLibrary.act(() => setMutation(CommentCreateMutation2));
    await commit({variables});
    const secondOperation = createOperationDescriptor(
      CommentCreateMutation2,
      variables,
    );
    expect(environment.executeMutation).toBeCalledTimes(2);
    expect(
      jest.mocked(environment.executeMutation).mock.calls[1][0].operation
        .request,
    ).toEqual(secondOperation.request);

    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      environment.mock.resolve(
        jest.mocked(environment.executeMutation).mock.calls[0][0].operation,
        data,
      );
      environment.mock.resolve(secondOperation, data);
    });
    expect(isInFlightFn).toBeCalledTimes(1);
    expect(isInFlightFn).toBeCalledWith(false);
  });
});

describe('unmount', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementationOnce(() => {});
  });

  it('does not setState on commit after unmount', async () => {
    await render(environment, CommentCreateMutation);
    await ReactTestingLibrary.act(() => {
      instance.unmount();
    });

    isInFlightFn.mockClear();
    await commit({variables});
    expect(isInFlightFn).toBeCalledTimes(0);
    expect(console.error).toBeCalledTimes(0);
  });

  it('does not setState on complete after unmount', async () => {
    await render(environment, CommentCreateMutation);
    await commit({variables});
    await ReactTestingLibrary.act(() => {
      instance.unmount();
    });

    isInFlightFn.mockClear();
    const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
      .operation;
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(operation, data),
    );
    expect(isInFlightFn).toBeCalledTimes(0);
    expect(console.error).toBeCalledTimes(0);
  });

  it('does not dispose previous in-flight mutaiton ', async () => {
    const onCompleted = jest.fn<ReadonlyArray<unknown>, unknown>();
    await render(environment, CommentCreateMutation);
    await commit({onCompleted, variables});
    await ReactTestingLibrary.act(() => {
      instance.unmount();
    });
    const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
      .operation;
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(operation, data),
    );
    expect(onCompleted).toBeCalledTimes(1);
    expect(onCompleted).toBeCalledWith(
      {
        commentCreate: {
          feedbackCommentEdge: {
            cursor: '<cursor>',
            node: {
              body: {
                text: '<text>',
              },
              id: '<id>',
            },
          },
        },
      },
      null,
    );
  });
});

// $FlowFixMe[missing-export] Not yet exists in the Flow types in OSS
// $FlowFixMe[prop-missing]
const Activity = React.unstable_Activity;

describe('<Activity> compatibility', () => {
  let setMode;

  const renderWithActivity = async (env: RelayMockEnvironment) => {
    let commitFn;
    function Renderer() {
      const [c, isMutationInFlight] = useMutation(CommentCreateMutation);
      commitFn = c;
      isInFlightFn(isMutationInFlight);
      return null;
    }

    function Wrapper() {
      const [mode, setModeFn] = useState('visible');
      setMode = setModeFn;
      return (
        <RelayEnvironmentProvider environment={env}>
          {/* $FlowFixMe[not-a-component] */}
          <Activity mode={mode}>
            <Renderer />
          </Activity>
        </RelayEnvironmentProvider>
      );
    }

    await ReactTestingLibrary.act(() => {
      instance = ReactTestingLibrary.render(<Wrapper />);
    });
    commit = async (config: any) =>
      await ReactTestingLibrary.act(() => {
        disposable = commitFn(config);
      });
  };

  it('reconciles isInFlight when mutation completes while hidden', async () => {
    await renderWithActivity(environment);
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);

    // Start a mutation
    isInFlightFn.mockClear();
    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    // Hide the component (simulates navigating to another tab)
    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      setMode('hidden');
    });

    // Mutation completes while hidden
    const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
      .operation;
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(operation, data),
    );

    // Show the component again (simulates navigating back)
    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      setMode('visible');
    });

    // isInFlight should be false, not stuck as true
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);
  });

  it('keeps isInFlight true when mutation is still in-flight after re-show', async () => {
    await renderWithActivity(environment);
    await commit({variables});
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    // Hide
    await ReactTestingLibrary.act(() => {
      setMode('hidden');
    });

    // Do NOT resolve mutation - it's still in flight

    // Show again
    isInFlightFn.mockClear();
    await ReactTestingLibrary.act(() => {
      setMode('visible');
    });

    // isInFlight should still be true since mutation hasn't completed
    expect(isInFlightFn).toHaveBeenLastCalledWith(true);

    // Now resolve the mutation
    isInFlightFn.mockClear();
    const operation = jest.mocked(environment.executeMutation).mock.calls[0][0]
      .operation;
    await ReactTestingLibrary.act(() =>
      environment.mock.resolve(operation, data),
    );
    expect(isInFlightFn).toHaveBeenLastCalledWith(false);
  });
});
