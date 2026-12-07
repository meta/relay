/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<9eea1e507e3473b8b3dd2682805a7fa3>>
 * @relayRscResolverSignature
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

import typeof {StringModulesTestPanel as __RelayRscComponent} from "../RelayRscStringModulesTestPanelResolver";
import type { RelayRscStringModulesTestPanel_renderer$key } from "./RelayRscStringModulesTestPanel_renderer.graphql";
import type { Node } from "react";
type __RelayRscExpectedArgNames = empty;
type __RelayRscExpectedArgs = {};
type __RelayRscExpectedProps = {
  args: __RelayRscExpectedArgs,
  renderer: RelayRscStringModulesTestPanel_renderer$key,
};
type __RelayRscExpectedComponent = (props: __RelayRscExpectedProps) => Node | Promise<Node>;
type __RelayRscAssert<T extends __RelayRscExpectedComponent, Args extends [any], RequiredProps extends keyof Args[0], RequiredArgs extends keyof Args[0]["args"], CallableProps extends Args[0]> = T;
export type __RelayRscResolverSignature = __RelayRscAssert<__RelayRscComponent, Parameters<__RelayRscComponent>, "renderer", __RelayRscExpectedArgNames, __RelayRscExpectedProps>;
