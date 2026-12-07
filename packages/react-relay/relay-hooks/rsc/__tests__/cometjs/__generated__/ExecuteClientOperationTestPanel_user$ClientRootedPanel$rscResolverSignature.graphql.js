/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<aac1e196a289c944fcac5059c0e4a9b5>>
 * @relayRscResolverSignature
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

import typeof {ClientRootedPanel as __RelayRscComponent} from "../ExecuteClientOperationTestResolvers";
import type { ExecuteClientOperationTestPanel_user$key } from "./ExecuteClientOperationTestPanel_user.graphql";
import type { Node } from "react";
type __RelayRscExpectedArgNames = "greeting";
type __RelayRscExpectedArgs = {
  greeting?: ?string,
};
type __RelayRscExpectedProps = {
  args: __RelayRscExpectedArgs,
  user: ExecuteClientOperationTestPanel_user$key,
};
type __RelayRscExpectedComponent = (props: __RelayRscExpectedProps) => Node | Promise<Node>;
type __RelayRscAssert<T extends __RelayRscExpectedComponent, Args extends [any], RequiredProps extends keyof Args[0], RequiredArgs extends keyof Args[0]["args"], CallableProps extends Args[0]> = T;
export type __RelayRscResolverSignature = __RelayRscAssert<__RelayRscComponent, Parameters<__RelayRscComponent>, keyof __RelayRscExpectedProps, __RelayRscExpectedArgNames, __RelayRscExpectedProps>;
