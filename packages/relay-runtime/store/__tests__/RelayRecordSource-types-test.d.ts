/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {RelayRecordSource} from '../RelayRecordSource';
import {Record, RecordMap, RecordSource} from '../RelayStoreTypes';

type Assert<T extends true> = T;
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends
  (<T>() => T extends B ? 1 : 2) ? true : false;
type Scalar = string | number | boolean | null | undefined;

declare const source: RecordSource;
declare const concreteSource: RelayRecordSource;

export type DefaultField = Assert<Equal<Record[string], unknown>>;
export type ScalarField = Assert<Equal<Record<Scalar>[string], Scalar>>;
export type ScalarSourceField = Assert<
  Equal<NonNullable<ReturnType<typeof source.get<Scalar>>>[string], Scalar>
>;
export type ScalarConcreteSourceField = Assert<
  Equal<NonNullable<ReturnType<typeof concreteSource.get<Scalar>>>[string], Scalar>
>;
export type DefaultSourceField = Assert<
  Equal<NonNullable<ReturnType<typeof source.get>>[string], unknown>
>;
export type DefaultConcreteSourceField = Assert<
  Equal<NonNullable<ReturnType<typeof concreteSource.get>>[string], unknown>
>;
export type ScalarRecordMap = Assert<
  {user: {__id: string; __typename: string; name: string; age: number}} extends RecordMap
    ? true
    : false
>;
export type MissingRecord = Assert<
  Equal<Extract<ReturnType<typeof source.get>, null | undefined>, null | undefined>
>;
