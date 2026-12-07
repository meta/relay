# query-root, S→C→S, cross-execution and two-field useId

- `banner` is an RSC field on `Query` (its record is the query root).
- `profilePanel` is selected directly by the query, by two executions of the
  same query with different variables and by a second query.
- `Card_user` is a client fragment that selects the RSC field `cardBadge`,
  whose component-only argument reads the operation variable `$label`.
- `Banner` and `CardBadge` each render a client component that calls `useId`.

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

## Banner

```tsx title="Banner.tsx"
import type { ReactNode } from "react";
import { useId } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import IdTag from "./IdTag";
import type { Banner_query$key } from "./__generated__/Banner_query.graphql";

/**
 * @relayField Query.banner(tone: String!): RelayRscValue
 * @rootFragment Banner_query
 */
const bannerFragment = graphql`
  fragment Banner_query on Query @server {
    viewer {
      name
    }
  }
`;

export function Banner(props: {
  query: Banner_query$key;
  args: { tone: string };
}): ReactNode {
  const query = useServerFragment(bannerFragment, props.query);
  const id = useId();
  return (
    <header data-server-id={id}>
      {props.args.tone.toUpperCase()}: {query.viewer?.name}
      <IdTag label="banner" />
    </header>
  );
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
const panelFragment = graphql`
  fragment ProfilePanel_user on User @server {
    name
    email
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: { greeting: string };
}): ReactNode {
  const user = useServerFragment(panelFragment, props.user);
  return (
    <h2>
      {props.args.greeting}, {user.name} ({user.email?.length})
    </h2>
  );
}
```

## Card Badge

```tsx title="CardBadge.tsx"
import type { ReactNode } from "react";
import { useId } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import IdTag from "./IdTag";
import type { CardBadge_user$key } from "./__generated__/CardBadge_user.graphql";

/**
 * @relayField User.cardBadge(label: String!): RelayRscValue
 * @rootFragment CardBadge_user
 */
const badgeFragment = graphql`
  fragment CardBadge_user on User @server {
    email
  }
`;

export function CardBadge(props: {
  user: CardBadge_user$key;
  args: { label: string };
}): ReactNode {
  const user = useServerFragment(badgeFragment, props.user);
  const id = useId();
  return (
    <em data-server-id={id}>
      {props.args.label}: {user.email?.length}
      <IdTag label="badge" />
    </em>
  );
}
```

## Id Tag

```tsx title="IdTag.tsx"
"use client";

import { useId } from "react";

export default function IdTag(props: { label: string }) {
  const id = useId();
  return <span id={id}>{props.label}-id</span>;
}
```

## Card

```tsx title="Card.tsx"
"use client";

import { useState } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

export default function Card(props: { user: Card_user$key }) {
  const user = useFragment(
    graphql`
      fragment Card_user on User {
        name
        badge: cardBadge(label: $label)
      }
    `,
    props.user,
  );
  const [open, setOpen] = useState(false);
  return (
    <aside>
      <button onClick={() => setOpen(!open)}>
        {user.name} card {open ? "open" : "closed"}
      </button>
      {user.badge}
    </aside>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Card from "./Card";
import type { PageQuery } from "./__generated__/PageQuery.graphql";
import type { PageOtherQuery } from "./__generated__/PageOtherQuery.graphql";

const pageQuery = graphql`
  query PageQuery($greeting: String!, $label: String!) @server {
    banner(tone: "loud")
    viewer {
      name
      panel: profilePanel(greeting: $greeting)
      ...Card_user @alias(as: "card")
    }
  }
`;

export default async function Page() {
  const hi = await serverQuery<PageQuery>(pageQuery, {
    greeting: "Hi",
    label: "Badge",
  });
  const hello = await serverQuery<PageQuery>(pageQuery, {
    greeting: "Hello",
    label: "Badge",
  });
  const other = await serverQuery<PageOtherQuery>(
    graphql`
      query PageOtherQuery @server {
        viewer {
          panel: profilePanel(greeting: "Hi")
        }
      }
    `,
    {},
  );
  return (
    <main>
      {hi.banner}
      <section>{hi.viewer?.panel}</section>
      <section>{hello.viewer?.panel}</section>
      <section>{other.viewer?.panel}</section>
      {hi.viewer?.card != null ? <Card user={hi.viewer.card} /> : null}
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
wait "LOUD: Ada"
wait "Hi, Ada (23)"
wait "Hello, Ada (23)"
wait "Badge: 23"
click button "Ada card closed"
wait "Ada card open"
wire-excludes "ada-private@example.com"
eval "modules.filter(name => /ProfilePanel_user|CardBadge_user|Banner_query/.test(name))"
```
