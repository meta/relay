/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<b78b9226dd5d89053d905b56d9589d81>>
 * @relayRscResolverSignature
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

import typeof {serverValuesTestAsync as __RelayRscComponent} from "../RelayServerValuesTestResolvers";
import type { RelayServerValuesTestAsync$key } from "./RelayServerValuesTestAsync.graphql";
type __RelayRscExpectedArgs = {};
type __RelayRscExpectedComponent = (rootKey: RelayServerValuesTestAsync$key, args: __RelayRscExpectedArgs) => ?string | Promise<?string>;
type __RelayRscAssert<T extends __RelayRscExpectedComponent> = T;
export type __RelayRscResolverSignature = __RelayRscAssert<__RelayRscComponent>;
