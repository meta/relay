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

import type {
  FieldError,
  FieldErrors,
  IEnvironment,
} from '../store/RelayStoreTypes';

const invariant = require('invariant');

function handleFieldErrors(
  environment: IEnvironment,
  fieldErrors: FieldErrors,
  loggingContext: unknown | void,
) {
  for (const fieldError of fieldErrors) {
    // First we log all events. Note that the logger may opt to throw its own
    // error here if it wants to throw an error that is better integrated into
    // site's error handling infrastructure.

    // Awkward. We don't want to attach the ui context in RelayReader where we
    // create the event, but it means we need to add it here instead of just
    // passing the event through.

    environment.relayFieldLogger({
      // the uiContext on fieldError undefined *always*,
      ...fieldError,
      // and this is where we assign loggingContext to uiContext to populate it
      uiContext: loggingContext,
    });
  }

  for (const fieldError of fieldErrors) {
    if (eventShouldThrow(fieldError)) {
      switch (fieldError.kind) {
        case 'relay_resolver.error':
          throw new Error(
            `Relay: Resolver error at path '${fieldError.fieldPath}' in '${fieldError.owner}'. Message: ${fieldError.error.message}`,
          );
        case 'relay_field_payload.error':
          throw new Error(
            `Relay: Received a field error in the server response for field '${fieldError.fieldPath}' in '${fieldError.owner}'. Message: ${fieldError.error.message}`,
          );
        case 'missing_expected_data.throw':
          throw new Error(
            `Relay: Missing expected data at path '${fieldError.fieldPath}' in '${fieldError.owner}'. See https://relay.dev/docs/next/debugging/why-null/ for likely causes.`,
          );
        case 'missing_required_field.throw': {
          let reason: string;
          if (fieldError.fieldValue === null) {
            reason =
              fieldError.fieldError != null
                ? `the server returned null with an error: ${fieldError.fieldError.message}`
                : 'the server returned null';
          } else {
            reason =
              'the field was missing in the store (data may not have been fetched, or was removed by a graph relationship change: https://relay.dev/docs/next/debugging/why-null/#graph-relationship-change)';
          }
          throw new Error(
            `Relay: Missing @required value at path '${fieldError.fieldPath}' in '${fieldError.owner}': ${reason}.`,
          );
        }
        case 'missing_required_field.log':
        case 'missing_expected_data.log':
          // These should have already been filtered out. Sadly, Flow Type
          // Guards don't work well with refining discriminated unions, so we
          // can't assert this via types.
          break;
        default:
          fieldError.kind as empty;
          invariant(false, 'Relay: Unexpected event kind: %s', fieldError.kind);
      }
    }
  }
}

function eventShouldThrow(event: FieldError): boolean {
  switch (event.kind) {
    case 'relay_resolver.error':
    case 'relay_field_payload.error':
      return event.shouldThrow && !event.handled;
    case 'missing_expected_data.throw':
    case 'missing_required_field.throw':
      return !event.handled;
    case 'missing_required_field.log':
    case 'missing_expected_data.log':
      return false;
    default:
      event.kind as empty;
      throw new Error('Relay: Unexpected event kind');
  }
}

function handlePotentialSnapshotErrors(
  environment: IEnvironment,
  fieldErrors: ?FieldErrors,
  loggingContext: unknown | void,
) {
  /**
   * Inside handleFieldErrors, we check for throwOnFieldError - but this fn logs the error anyway by default
   * which is why this still should run in any case there's errors.
   */
  if (fieldErrors != null) {
    handleFieldErrors(environment, fieldErrors, loggingContext);
  }
}

module.exports = {
  eventShouldThrow,
  handlePotentialSnapshotErrors,
};
