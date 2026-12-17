/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {ReactNode} from 'react';
import {
  IEnvironment,
  NormalizationSplitOperation,
  PayloadData,
  PayloadError,
  ReaderFragment,
} from 'relay-runtime';

/**
 * An RSC field, as an operation's `serverHandoff.rsc` describes it: the
 * component that renders it (the module's `componentExportName` export), and
 * the fragment it reads.
 */
export interface RscFieldDescriptor {
    readonly componentArgumentNames: ReadonlyArray<string>;
    readonly componentExportName: string;
    readonly componentModuleProvider: () => unknown;
    readonly definitionID: string;
    readonly fragmentPropName: string;
    readonly normalizationFragment: NormalizationSplitOperation;
    readonly readerFragment: ReaderFragment;
    readonly renderID: string;
}

export interface RscFieldExecution {
    /**
     * The field. Its root fragment selection is read by its
     * `normalizationFragment`, not through root fragment instances.
     */
    readonly field: RscFieldDescriptor;
    /** The record the field is on, and its type. */
    readonly dataID: string;
    readonly typeName: string;
    /**
     * What the server returned for the selection at that record, and the
     * errors in it, with paths from the record.
     */
    readonly data: PayloadData;
    readonly errors?: PayloadError[];
    /** The field's arguments: its root fragment's and its component's. */
    readonly args?: Record<string, unknown>;
    /** The operation's variables. */
    readonly variables?: Record<string, unknown>;
}

/**
 * The element of an RSC field of an operation that a GraphQL server executed
 * itself, rendered from the data the server returned for the field's root
 * fragment selection, for the host to render to Flight. `environment` is the
 * server Environment (`createServerEnvironment(...).getEnvironment()`); the
 * field's server components read the data with `useServerFragment`.
 */
export function executeRscField(
    environment: IEnvironment,
    execution: RscFieldExecution,
): ReactNode;
