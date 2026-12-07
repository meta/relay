/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @oncall relay
 *
 * @generated SignedSource<<18a24b3bd5c6e28546d4fc545092602c>>
 * @relayRscResolverSignature
 * @flow
 * @lightSyntaxTransform
 */

/* eslint-disable */

import typeof {serverValuesTestTone as __RelayRscComponent} from "../RelayServerValuesTestResolvers";
import type { RelayServerValuesTestTone$key } from "./RelayServerValuesTestTone.graphql";
type __RelayRscExpectedArgs = {
  tone: string,
};
type __RelayRscExpectedComponent = (rootKey: RelayServerValuesTestTone$key, args: __RelayRscExpectedArgs) => ?string | Promise<?string>;
type __RelayRscAssert<T extends __RelayRscExpectedComponent> = T;
export type __RelayRscResolverSignature = __RelayRscAssert<__RelayRscComponent>;
