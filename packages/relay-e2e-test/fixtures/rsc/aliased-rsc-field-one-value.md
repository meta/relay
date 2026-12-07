# One RSC Field and One Server Value Under Two Aliases

A field selected under two aliases with the same arguments has one storage
key, so Relay keeps one value for it. Here a server query hands off a client
fragment, and a client-rooted query selects fields directly; each selects an
RSC field twice, under the aliases `first` and `second`, and a server value
twice, under `a` and `b`. Each RSC field renders once on the server (its
component logs each render), both aliases show the same element, and the
browser's normalizer receives one value per storage key, so it logs no
conflicting field.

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
import { ID, Int } from "grats";

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  points: Int = 21;
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Profile Panel

```tsx title="ProfilePanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { ProfilePanel_user$key } from "./__generated__/ProfilePanel_user.graphql";

/**
 * @relayField User.profilePanel(greeting: String!): RelayRscValue
 * @rootFragment ProfilePanel_user
 */
const profilePanelFragment = graphql`
  fragment ProfilePanel_user on User @server {
    name
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: { greeting: string };
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  console.log(`rendered panel ${props.args.greeting}`);
  return (
    <span>
      {props.args.greeting}, {user.name}
    </span>
  );
}
```

## Score

```ts title="Score.ts"
import { graphql, readFragment } from "relay-runtime";
import type { Score_user$key } from "./__generated__/Score_user.graphql";

/**
 * @relayField User.score: Int
 * @rootFragment Score_user
 */
export function score(key: Score_user$key): number {
  const user = readFragment(
    graphql`
      fragment Score_user on User @server {
        points
      }
    `,
    key,
  );
  return (user.points ?? 0) * 2;
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import ClientCard from "./ClientCard";
import ServerCard from "./ServerCard";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...ServerCard_user @alias(as: "card")
        }
      }
    `,
    {},
  );
  return (
    <main>
      {data.viewer == null ? null : <ServerCard user={data.viewer.card} />}
      <ClientCard />
    </main>
  );
}
```

## Server Card

```tsx title="ServerCard.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { ServerCard_user$key } from "./__generated__/ServerCard_user.graphql";

export default function ServerCard(props: { user: ServerCard_user$key }) {
  const data = useFragment(
    graphql`
      fragment ServerCard_user on User {
        first: profilePanel(greeting: "Handed off")
        second: profilePanel(greeting: "Handed off")
        a: score
        b: score
      }
    `,
    props.user,
  );
  return (
    <section>
      <p>Handed-off first: {data.first}</p>
      <p>Handed-off second: {data.second}</p>
      <p>
        Handed-off scores: {data.a} and {data.b}
      </p>
    </section>
  );
}
```

## Client Card

```tsx title="ClientCard.tsx"
"use client";

import { Suspense, useEffect, useState } from "react";
import { useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { ClientCardQuery } from "./__generated__/ClientCardQuery.graphql";

function ClientCardContent() {
  const data = useLazyLoadQuery<ClientCardQuery>(
    graphql`
      query ClientCardQuery {
        viewer {
          first: profilePanel(greeting: "Client-rooted")
          second: profilePanel(greeting: "Client-rooted")
          a: score
          b: score
        }
      }
    `,
    {},
  );
  // Hydration commits once the browser's own execution has delivered.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  return (
    <section>
      {hydrated ? <p>Client card hydrated</p> : null}
      <p>Client-rooted first: {data.viewer?.first}</p>
      <p>Client-rooted second: {data.viewer?.second}</p>
      <p>
        Client-rooted scores: {data.viewer?.a} and {data.viewer?.b}
      </p>
    </section>
  );
}

export default function ClientCard() {
  return (
    <Suspense fallback={<p>Loading client card...</p>}>
      <ClientCardContent />
    </Suspense>
  );
}
```

## Hosts

```hosts
cometjs
```

## Steps

```steps
wait "Handed-off scores: 42 and 42"
count "Handed off, Ada" 2
wait "Client card hydrated"
wait "Client-rooted scores: 42 and 42"
count "Client-rooted, Ada" 2
```
