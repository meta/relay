# Relay Resolver RSC Field in a Server Query

A Relay Resolver field typed `RelayRscValue` is rendered by an authored Server
Component. The `@server` query selects it like any other field. The server
renders the component from the resolver's root fragment, and the field's value
reaches the browser as rendered output inside the Flight stream: the browser
never loads the component's module (see Browser Modules) or its server-only
data.

Field arguments the root fragment declares (`length`) are passed to the
fragment; the rest (`greeting`) reach the component as `args`. The component
also hands an aliased client fragment to a Client Component — an ownership
transition inside the field — which stays interactive.

## Relay Config

```json title="relay.config.json"
{
  "src": "./",
  "schema": "./schema.graphql",
  "language": "typescript",
  "featureFlags": {
    "enable_relay_rsc": true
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
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
  /** @gqlField */
  email: string;
};

/** @gqlField */
export function initials(user: User, args: { length: Int }): string {
  return user.name.slice(0, args.length).toUpperCase();
}

/** @gqlQueryField */
export function viewer(): User {
  return { id: "4", name: "Ada", email: "ada-private@example.com" };
}
```

## Profile Panel

The resolver: a Server Component exported under the field's name.

```tsx title="ProfilePanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import ProfileBadge from "./ProfileBadge";
import type { ProfilePanel_user$key } from "./__generated__/ProfilePanel_user.graphql";

/**
 * @relayField User.profilePanel(greeting: String!, length: Int!): RelayRscValue
 * @rootFragment ProfilePanel_user
 */
const profilePanelFragment = graphql`
  fragment ProfilePanel_user on User
  @argumentDefinitions(length: { type: "Int!" })
  @server {
    name
    email
    initials(length: $length)
    ...ProfileBadge_user @alias(as: "badge")
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: { greeting: string };
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  return (
    <section>
      <h2>
        {props.args.greeting}, {user.name} ({user.initials})
      </h2>
      <p>The server read a {user.email?.length}-character email.</p>
      <ProfileBadge user={user.badge} />
    </section>
  );
}
```

## Profile Badge

```tsx title="ProfileBadge.tsx"
"use client";

import { useState } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { ProfileBadge_user$key } from "./__generated__/ProfileBadge_user.graphql";

export default function ProfileBadge(props: { user: ProfileBadge_user$key }) {
  const user = useFragment(
    graphql`
      fragment ProfileBadge_user on User {
        name
      }
    `,
    props.user,
  );
  const [stars, setStars] = useState(0);
  return (
    <button onClick={() => setStars(stars + 1)}>
      {user.name} has {stars} stars
    </button>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          name
          panel: profilePanel(greeting: "Welcome back", length: 2)
        }
      }
    `,
    {},
  );
  return (
    <main>
      <h1>{data.viewer?.name}</h1>
      {data.viewer?.panel}
    </main>
  );
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Welcome back, Ada (AD)"
click button "Ada has 0 stars"
wait "Ada has 1 stars"
wire-excludes "ada-private@example.com"
```
