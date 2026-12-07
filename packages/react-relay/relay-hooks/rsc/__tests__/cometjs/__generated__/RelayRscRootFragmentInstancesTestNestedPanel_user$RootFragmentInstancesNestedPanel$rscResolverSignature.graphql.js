/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<92d4ca384ceaea7f013d3e8198aecdc4>>
 * @relayRscResolverSignature
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

import typeof {RootFragmentInstancesNestedPanel as __RelayRscComponent} from "../RelayRscRootFragmentInstancesTestResolvers";
import type { RelayRscRootFragmentInstancesTestNestedPanel_user$key } from "./RelayRscRootFragmentInstancesTestNestedPanel_user.graphql";
import type { Node } from "react";
type __RelayRscExpectedArgNames = empty;
type __RelayRscExpectedArgs = {};
type __RelayRscExpectedProps = {
  args: __RelayRscExpectedArgs,
  user: RelayRscRootFragmentInstancesTestNestedPanel_user$key,
};
type __RelayRscExpectedComponent = (props: __RelayRscExpectedProps) => Node | Promise<Node>;
type __RelayRscAssert<T extends __RelayRscExpectedComponent, Args extends [any], RequiredProps extends keyof Args[0], RequiredArgs extends keyof Args[0]["args"], CallableProps extends Args[0]> = T;
export type __RelayRscResolverSignature = __RelayRscAssert<__RelayRscComponent, Parameters<__RelayRscComponent>, "user", __RelayRscExpectedArgNames, __RelayRscExpectedProps>;
