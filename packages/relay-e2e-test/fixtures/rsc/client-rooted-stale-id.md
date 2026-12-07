# A client-rooted RSC query whose artifact the server does not know (skew) fails before publishing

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
};

/** @gqlQueryField */
export function viewer(): User {
  return { id: "4", name: "Ada" };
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
  fragment ProfilePanel_user on User @server {
    name
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  return <p>Panel for {user.name}</p>;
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

import { Component, Suspense, useEffect, useState, type ReactNode } from "react";
import { useFragment, useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { ClientProfileQuery } from "./__generated__/ClientProfileQuery.graphql";
import type { ClientProfile_user$key } from "./__generated__/ClientProfile_user.graphql";
import ClientProfileQueryNode from "./__generated__/ClientProfileQuery.graphql";

// An artifact from another build: its persisted ID is not in the server's registry.
(ClientProfileQueryNode as any).params.id = "0000stale0000";

class QueryBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error != null ? <p>Query failed: {this.state.error.message}</p> : this.props.children;
  }
}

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
    <QueryBoundary>
      <Suspense fallback={<p>Loading profile...</p>}>
        <Profile />
      </Suspense>
    </QueryBoundary>
  ) : null;
}
```

## Steps

```steps
wait "Query failed: RSC operation rejected (400)"
absent "Panel for Ada"
requests "POST /graphql" 1
```
