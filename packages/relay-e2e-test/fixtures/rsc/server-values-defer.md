# Server values: a slow value in a deferred fragment

A handed-off payload waits for the server values it holds, as a GraphQL
response waits for its slowest field. To show the rest of a Client
Component's data first, the component spreads the fragment that selects the
slow value with `@defer`: the card renders as soon as the query's first
payload arrives, and the deferred fragment, read by its own component under
Suspense, renders once the value settles.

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

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  title: string = "Dr.";
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Label

```ts title="Label.ts"
import { graphql, readFragment } from "relay-runtime";
import { waitForGate } from "../RelayRscHost";
import type { Label_user$key } from "./__generated__/Label_user.graphql";

/**
 * @relayField User.label: String
 * @rootFragment Label_user
 */
export async function label(key: Label_user$key): Promise<string> {
  const user = readFragment(
    graphql`
      fragment Label_user on User @server {
        name
        title
      }
    `,
    key,
  );
  await waitForGate("label");
  return `${user.title} ${user.name}`;
}
```

## Card

```tsx title="Card.tsx"
"use client";

import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import CardLabel from "./CardLabel";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

export default function Card(props: { user: Card_user$key }) {
  const user = useFragment(
    graphql`
      fragment Card_user on User {
        name
        ...CardLabel_user @defer(label: "label")
      }
    `,
    props.user,
  );
  return (
    <section>
      <h2>Card for {user.name}</h2>
      <Suspense fallback={<p>Loading label...</p>}>
        <CardLabel user={user} />
      </Suspense>
    </section>
  );
}
```

## Card Label

```tsx title="CardLabel.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { CardLabel_user$key } from "./__generated__/CardLabel_user.graphql";

export default function CardLabel(props: { user: CardLabel_user$key }) {
  const user = useFragment(
    graphql`
      fragment CardLabel_user on User {
        label
      }
    `,
    props.user,
  );
  return <p>Label: {user.label}</p>;
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Card from "./Card";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...Card_user @alias(as: "card")
        }
      }
    `,
    {},
  );
  return (
    <main>
      <Suspense fallback={<p>Loading card...</p>}>
        {data.viewer != null ? <Card user={data.viewer.card} /> : null}
      </Suspense>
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
wait "Card for Ada"
wait "Loading label..."
release "label"
wait "Label: Dr. Ada"
```
