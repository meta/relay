# Provider cohorts in a client-rooted RSC query: client-selection providers come from the client, server-only (root fragment) providers from the server

The provider returns `true` in the browser and `false` on a server. The
browser sends its value; the server must execute and normalize with it, not
re-run the provider.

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
  return { id: "4", name: "Ada", email: "ada@example.com" };
}
```

## Provider

```ts title="ShowPanel.relayprovider.ts"
export default {
  get(): boolean {
    return typeof window !== "undefined";
  },
};
```

## Server Flag Provider

```ts title="ServerFlag.relayprovider.ts"
export default {
  get(): boolean {
    return typeof window === "undefined";
  },
};
```

## Profile Panel

```tsx title="ProfilePanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { ProfilePanel_user$key } from "./__generated__/ProfilePanel_user.graphql";

/**
 * @relayField User.profilePanel: RelayRscValue
 * @rootFragment ProfilePanel_user
 */
const profilePanelFragment = graphql`
  fragment ProfilePanel_user on User
  @server
  @argumentDefinitions(
    serverFlag: { type: "Boolean!", provider: "./ServerFlag.relayprovider" }
  ) {
    name
    email @include(if: $serverFlag)
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  return <p>Panel for {user.name} (email: {user.email ?? "hidden"})</p>;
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

import { Suspense, useEffect, useState } from "react";
import { useFragment, useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { ClientProfileQuery } from "./__generated__/ClientProfileQuery.graphql";
import type { ClientProfile_user$key } from "./__generated__/ClientProfile_user.graphql";

function Panel(props: { user: ClientProfile_user$key }) {
  const user = useFragment(
    graphql`
      fragment ClientProfile_user on User
      @argumentDefinitions(
        showPanel: { type: "Boolean!", provider: "./ShowPanel.relayprovider" }
      ) {
        panel: profilePanel @include(if: $showPanel)
      }
    `,
    props.user,
  );
  return <div>{user.panel ?? <p>No panel</p>}</div>;
}

function Profile() {
  const data = useLazyLoadQuery<ClientProfileQuery>(
    graphql`
      query ClientProfileQuery {
        viewer {
          name
          ...ClientProfile_user
        }
      }
    `,
    {},
  );
  return (
    <section>
      <h1>{data.viewer?.name}</h1>
      {data.viewer != null ? <Panel user={data.viewer} /> : null}
    </section>
  );
}

export default function ClientProfile() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? (
    <Suspense fallback={<p>Loading profile...</p>}>
      <Profile />
    </Suspense>
  ) : null;
}
```

## Steps

```steps
wait "Ada"
wait "Panel for Ada (email: ada@example.com)"
```
