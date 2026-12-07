# Client-Rooted Query with a Deferred Wave Only the Server Reads

A client-rooted query selects an RSC field whose root fragment defers a field
the browser never reads. The server request carries that `@defer`, so its
deferred payload reaches the host, but the client artifact has no selection for
it. Projecting the payload chain onto the client artifact drops that payload:
the deferred value never reaches the browser, while the Server Component that
reads it renders once it arrives.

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

`secret` waits for the `secret` gate.

```ts title="server.ts"
import { ID } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  async secret(): Promise<string> {
    await waitForGate("secret");
    return "CLIENT_QUERY_INVISIBLE_WAVE_MUST_NOT_REACH_THE_BROWSER";
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Profile Panel

```tsx title="ProfilePanel.tsx"
import { Suspense, type ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { ProfilePanel_secret$key } from "./__generated__/ProfilePanel_secret.graphql";
import type { ProfilePanel_user$key } from "./__generated__/ProfilePanel_user.graphql";

/**
 * @relayField User.profilePanel(greeting: String!): RelayRscValue
 * @rootFragment ProfilePanel_user
 */
const profilePanelFragment = graphql`
  fragment ProfilePanel_user on User @server {
    name
    ...ProfilePanel_secret @defer(label: "secret")
  }
`;

const secretFragment = graphql`
  fragment ProfilePanel_secret on User @server {
    secret
  }
`;

function SecretLength(props: { user: ProfilePanel_secret$key }): ReactNode {
  const user = useServerFragment(secretFragment, props.user);
  return <>{user.secret?.length}</>;
}

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: { greeting: string };
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  return (
    <p>
      {props.args.greeting}, {user.name} (
      <Suspense fallback="waiting for">
        <SecretLength user={user} />
      </Suspense>{" "}
      secret characters)
    </p>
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

import { Suspense } from "react";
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
  return (
    <Suspense fallback={<p>Loading profile...</p>}>
      <Profile />
    </Suspense>
  );
}
```

## Steps

```steps
wait "Hi, Ada (waiting for secret characters)"
release "secret"
wait "Hi, Ada (54 secret characters)"
wire-excludes "CLIENT_QUERY_INVISIBLE_WAVE_MUST_NOT_REACH_THE_BROWSER"
```
