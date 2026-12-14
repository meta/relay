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

export type {
  GCReadAuditorCollection,
  GCReadAuditorCounts,
  GCReadFinding,
} from './store/createGCReadAuditor_EXPERIMENTAL';
export type {FragmentState} from './store/observeFragmentExperimental';
import type {DataID} from './util/RelayRuntimeTypes';

const createGCReadAuditor = require('./store/createGCReadAuditor_EXPERIMENTAL');
const resolverDataInjector = require('./store/live-resolvers/resolverDataInjector');
const {observeFragment} = require('./store/observeFragmentExperimental');
const {observeQuery} = require('./store/observeQueryExperimental');
const {waitForFragmentData} = require('./store/waitForFragmentExperimental');

// Annotates a strong object return type, where `A` is the GraphQL typename and `Typename` is the
// `__typename` field for returning an interface
// eslint-disable-next-line no-unused-vars
export type IdOf<A extends string, Typename extends void | string = void> = [
  Typename,
] extends [void]
  ? {id: DataID}
  : {id: DataID, __typename: Typename};

/**
 * Annotates a `RelayResolverValue` GraphQL return type. Using this type in the
 * return position of a Relay Resolver informs Relay that it should model this
 * field as returning a `RelayResolverValue` type. See the docs for more
 * information:
 *
 * https://relay.dev/docs/next/guides/relay-resolvers/return-types/#javascript-values
 *
 * Note: This type forces the value to be non-maybe. This is required in order
 * to allow the Relay compiler to "see", via static analysis, if the field
 * can return null or not. If the field is nullable, you can type it as
 * returning `?RelayResolverValue<T>`.
 */
export type RelayResolverValue<A> = NonNullable<A>;

type ErrorResult<Error> = {
  readonly ok: false,
  readonly errors: ReadonlyArray<Error>,
};

type OkayResult<T> = {
  readonly ok: true,
  readonly value: T,
};

export type Result<T, Error> = OkayResult<T> | ErrorResult<Error>;

function isValueResult<T = unknown>(
  input: Result<T, Error>,
): input is OkayResult<T> {
  return input.ok === (true as const);
}

function isErrorResult<T = unknown>(
  input: Result<T, Error>,
): input is ErrorResult<Error> {
  return input.ok === (false as const);
}

module.exports = {
  createGCReadAuditor,
  isErrorResult,
  isValueResult,
  observeFragment,
  observeQuery,
  resolverDataInjector,
  waitForFragmentData,
};
