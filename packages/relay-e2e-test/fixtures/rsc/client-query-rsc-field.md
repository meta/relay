# Client-Rooted Query with an RSC Field

A Client Component loads an ordinary-looking query with `useLazyLoadQuery`,
but the query selects a `RelayRscValue` resolver field. The compiler splits it
by placement: the browser's artifact is a persisted request with no text, and
the full request lives in a server-only artifact the host loads by persisted
ID. The host executes it, projects the response, renders the field's Server
Component, and answers with one Flight payload. Remounting the query is a store
hit: the rendered field lives in an ordinary Relay record.

The field's component wraps a slower Server Component in its own Suspense
boundary. Its fallback renders with the rest of the field, and its content
streams into the same Flight response when it is ready. A second boundary's
content is ready at once, so it renders even though its fallback (a Server
Component that is never needed) is still pending.

## Relay Config

Client-rooted RSC operations need persisted queries and a host mode that
allows them.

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

```ts title="server.ts"
import { ID } from "grats";

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
  /** @gqlField */
  email: string;
};

/** @gqlQueryField */
export function viewer(): User {
  return { id: "4", name: "Ada", email: "ada-private@example.com" };
}
```

## Profile Panel

`ProfileStats` waits for the `stats` gate; `PendingFallback` waits for the
`fallback` gate.

```tsx title="ProfilePanel.tsx"
import { Suspense, type ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment, waitForGate } from "../RelayRscHost";
import type { ProfilePanel_user$key } from "./__generated__/ProfilePanel_user.graphql";

/**
 * @relayField User.profilePanel(greeting: String!): RelayRscValue
 * @rootFragment ProfilePanel_user
 */
const profilePanelFragment = graphql`
  fragment ProfilePanel_user on User @server {
    name
    email
  }
`;

async function ProfileStats() {
  await waitForGate("stats");
  return <span>Stats are ready</span>;
}

async function PendingFallback() {
  await waitForGate("fallback");
  return <span>Loading badge...</span>;
}

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: { greeting: string };
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  return (
    <div>
      <p>
        {props.args.greeting}, {user.name} ({user.email?.length} email characters)
      </p>
      <Suspense fallback={<span>Loading stats...</span>}>
        <ProfileStats />
      </Suspense>
      <Suspense fallback={<PendingFallback />}>
        <span>Badge is ready</span>
      </Suspense>
    </div>
  );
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

import { Suspense, useState } from "react";
import { useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { ClientProfileQuery } from "./__generated__/ClientProfileQuery.graphql";

function Profile() {
  const data = useLazyLoadQuery<ClientProfileQuery>(
    graphql`
      query ClientProfileQuery {
        viewer {
          name
          panel: profilePanel(greeting: "Hi")
        }
      }
    `,
    {},
  );
  return (
    <section>
      <h1>{data.viewer?.name}</h1>
      {data.viewer?.panel}
    </section>
  );
}

export default function ClientProfile() {
  const [shown, setShown] = useState(true);
  return (
    <div>
      <button onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
      {shown ? (
        <Suspense fallback={<p>Loading profile...</p>}>
          <Profile />
        </Suspense>
      ) : null}
    </div>
  );
}
```

## Steps

```steps
wait "Hi, Ada (23 email characters)"
wait "Badge is ready"
wait "Loading stats..."
release "stats"
wait "Stats are ready"
release "fallback"
click button "Hide"
absent "Hi, Ada"
click button "Show"
wait "Hi, Ada (23 email characters)"
wait "Stats are ready"
wire-excludes "ada-private@example.com"
```
