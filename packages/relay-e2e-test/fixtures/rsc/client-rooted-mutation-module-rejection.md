# A client-rooted mutation's RSC field whose module fails

A mutation selects the RSC field `failingPanel`, whose component's module
fails as the mutation's response is delivered. The element the mutation
delivered fails at its error boundary. No follow-up
payload is sent for a mutation (it would run the mutation's updater again), so
the updater runs once and the Store keeps the value.

## Relay Config

```json title="relay.config.json"
{
  "src": "./",
  "schema": "./schema.graphql",
  "language": "typescript",
  "persistConfig": {
    "file": "./persisted-queries.json"
  },
  "featureFlags": {
    "enable_relay_rsc": true
  },
  "relayRsc": {
    "mode": "cometjs"
  },
  "rscNodeType": {
    "name": "ReactNode",
    "path": "react"
  }
}
```

## Server

The mutation waits for the `rename` gate before it applies.

```ts title="server.ts"
import { ID } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
};

/** @gqlType */
type RenamePayload = {
  /** @gqlField */
  viewer: User;
  /** @gqlField */
  newName: string;
};

const viewerRecord: User = { id: "4", name: "Ada" };

/** @gqlQueryField */
export function viewer(): User {
  return viewerRecord;
}

/** @gqlMutationField */
export async function renameViewer(args: { name: string }): Promise<RenamePayload> {
  await waitForGate("rename");
  viewerRecord.name = args.name;
  return { viewer: viewerRecord, newName: args.name };
}
```

## Failing Panel

The module resolves only once the `module` gate opens, and then fails.

```tsx title="FailingPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment, waitForGate } from "../RelayRscHost";
import type { FailingPanel_user$key } from "./__generated__/FailingPanel_user.graphql";

/**
 * @relayField User.failingPanel: RelayRscValue
 * @rootFragment FailingPanel_user
 */
const panelFragment = graphql`
  fragment FailingPanel_user on User @server {
    name
  }
`;

declare const module: { exports: unknown };

export function FailingPanel(props: { user: FailingPanel_user$key }): ReactNode {
  const user = useServerFragment(panelFragment, props.user);
  return <p>Panel for {user.name}</p>;
}

module.exports = waitForGate("module").then(() => {
  throw new Error("FailingPanel failed to load");
});
```

## Boundary

```tsx title="Boundary.tsx"
"use client";

import { Component, type ReactNode } from "react";

export default class Boundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error != null) {
      return <p role="alert">Panel failed: {this.state.error.message}</p>;
    }
    return this.props.children;
  }
}
```

## Greeting Panel

```tsx title="GreetingPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { GreetingPanel_user$key } from "./__generated__/GreetingPanel_user.graphql";

/**
 * @relayField User.greetingPanel: RelayRscValue
 * @rootFragment GreetingPanel_user
 */
const greetingPanelFragment = graphql`
  fragment GreetingPanel_user on User @server {
    name
  }
`;

export function GreetingPanel(props: {
  user: GreetingPanel_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(greetingPanelFragment, props.user);
  return <span>Server says hello to {user.name}</span>;
}
```

## Receipt

An RSC field on the id-less payload type.

```tsx title="Receipt.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { Receipt_payload$key } from "./__generated__/Receipt_payload.graphql";

/**
 * @relayField RenamePayload.receipt: RelayRscValue
 * @rootFragment Receipt_payload
 */
const receiptFragment = graphql`
  fragment Receipt_payload on RenamePayload @server {
    newName
  }
`;

export function Receipt(props: {
  payload: Receipt_payload$key;
  args: Record<never, never>;
}): ReactNode {
  const payload = useServerFragment(receiptFragment, props.payload);
  return <em>Receipt: renamed to {payload.newName}</em>;
}
```

## Page

```tsx title="Page.tsx"
import ClientProfile from "./ClientProfile";

export default function Page() {
  return (
    <main>
      <ClientProfile />
    </main>
  );
}
```

## Client Profile

```tsx title="ClientProfile.tsx"
"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useLazyLoadQuery, useMutation } from "react-relay";
import Boundary from "./Boundary";
import { graphql } from "relay-runtime";
import type { ClientProfileQuery } from "./__generated__/ClientProfileQuery.graphql";
import type { ClientProfileRenameMutation } from "./__generated__/ClientProfileRenameMutation.graphql";

function Profile() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const data = useLazyLoadQuery<ClientProfileQuery>(
    graphql`
      query ClientProfileQuery {
        viewer {
          id
          name
          greetingPanel
        }
      }
    `,
    {},
  );
  const [commit] = useMutation<ClientProfileRenameMutation>(graphql`
    mutation ClientProfileRenameMutation($name: String!) {
      renameViewer(name: $name) {
        viewer {
          id
          name
          failingPanel
        }
      }
    }
  `);
  const [receipt, setReceipt] = useState<ReactNode>(null);
  const viewer = data.viewer;
  if (viewer == null) {
    return null;
  }
  return (
    <section>
      <p>Name: {viewer.name}</p>
      <p>Primary: {viewer.greetingPanel}</p>
      <p>Peer: {viewer.greetingPanel}</p>
      <button
        onClick={() =>
          commit({
            variables: { name: "Grace" },
            optimisticUpdater: (store) => {
              store.getRoot().getLinkedRecord("viewer")?.setValue("Grace", "name");
            },
            updater: () => {
              console.log("updater ran");
            },
            onCompleted: (response) => {
              setReceipt(response.renameViewer?.viewer?.failingPanel ?? "No panel");
            },
          })
        }
      >
        Rename
      </button>
      <Boundary>
        <Suspense fallback={<p>Loading panel...</p>}>{receipt}</Suspense>
      </Boundary>
      {hydrated ? <p>Profile hydrated</p> : null}
    </section>
  );
}

export default function ClientProfile() {
  return (
    <Suspense fallback={<p>Loading profile...</p>}>
      <Profile />
    </Suspense>
  );
}
```

## Steps

The profile is server-rendered, and it hydrates once the browser's own
`ClientProfileQuery` has rendered. The rename is clicked only then: a click on
content still hydrating would make React hydrate it inside user-event's
synchronous `act`, where the query suspends it.

```steps
wait "Server says hello to Ada"
wait "Profile hydrated"
click button "Rename"
release "rename"
release "module"
wait "Panel failed: FailingPanel failed to load"
wait "Name: Grace"
```
