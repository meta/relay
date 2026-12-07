/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<0898eb9b50e07d14108bcd847b806d6a>>
 * @relayRscResolverSignature
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

import typeof {clientRootedAsync as __RelayRscComponent} from "../ExecuteClientOperationTestResolvers";
import type { ExecuteClientOperationTestAsync$key } from "./ExecuteClientOperationTestAsync.graphql";
type __RelayRscExpectedArgs = {};
type __RelayRscExpectedComponent = (rootKey: ExecuteClientOperationTestAsync$key, args: __RelayRscExpectedArgs) => ?string | Promise<?string>;
type __RelayRscAssert<T extends __RelayRscExpectedComponent> = T;
export type __RelayRscResolverSignature = __RelayRscAssert<__RelayRscComponent>;
