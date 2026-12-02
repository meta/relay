/*
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @generated SignedSource<<8e1febc5518125f3d83e29860f4b25d2>>
 */

mod generate_flow_commonjs;

use generate_flow_commonjs::transform_fixture;
use fixture_tests::test_fixture;

#[tokio::test]
async fn non_unified_refetchable() {
    let input = include_str!("generate_flow_commonjs/fixtures/non-unified-refetchable.graphql");
    let expected = include_str!("generate_flow_commonjs/fixtures/non-unified-refetchable.expected");
    test_fixture(transform_fixture, file!(), "non-unified-refetchable.graphql", "generate_flow_commonjs/fixtures/non-unified-refetchable.expected", input, expected).await;
}

#[tokio::test]
async fn unified_refetchable() {
    let input = include_str!("generate_flow_commonjs/fixtures/unified-refetchable.graphql");
    let expected = include_str!("generate_flow_commonjs/fixtures/unified-refetchable.expected");
    test_fixture(transform_fixture, file!(), "unified-refetchable.graphql", "generate_flow_commonjs/fixtures/unified-refetchable.expected", input, expected).await;
}
