# Two identical client-rooted RSC mutations execute twice; Client-Rooted Mutation with an RSC Field

A mutation selects `RelayRscValue` resolver fields in its payload, so it runs
as a client-rooted RSC operation: one POST carrying only the persisted ID, the
variables, and the mutation's client root ID; one Flight response with the
projected payload and the fields rendered on the server. An optimistic update
changes the name immediately, while both consumers of the server-rendered
field keep its last committed rendering until the mutation commits; then both
update together.

The payload type has no `id`, so its records are identified relative to the
mutation's root. The `receipt` field on it is readable from the committed
response only if the server projected the payload under the root ID the
browser sent.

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

const executions = { count: 0 };

/** @gqlMutationField */
export async function renameViewer(args: { name: string }): Promise<RenamePayload> {
  executions.count += 1;
  console.log(`renameViewer execution #${executions.count} (${args.name})`);
  await waitForGate("rename");
  viewerRecord.name = args.name;
  return { viewer: viewerRecord, newName: args.name };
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

import { Suspense, useState, type ReactNode } from "react";
import { useLazyLoadQuery, useMutation } from "react-relay";
import { graphql } from "relay-runtime";
import type { ClientProfileQuery } from "./__generated__/ClientProfileQuery.graphql";
import type { ClientProfileRenameMutation } from "./__generated__/ClientProfileRenameMutation.graphql";

function Profile() {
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
          greetingPanel
        }
        receipt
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
            updater: (_store, data) => {
              console.log("updater receipt present:", String(data?.renameViewer?.receipt != null));
            },
            onCompleted: (response) => {
              setReceipt(response.renameViewer?.receipt ?? "No receipt");
            },
          })
        }
      >
        Rename
      </button>
      <div>{receipt}</div>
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

```steps
wait "Server says hello to Ada"
click button "Rename"
click button "Rename"
release "rename"
wait "Receipt: renamed to Grace"
count "Server says hello to Grace" 2
requests "POST /graphql" 3
```
