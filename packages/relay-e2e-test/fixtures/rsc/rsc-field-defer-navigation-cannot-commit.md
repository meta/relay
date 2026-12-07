# A navigation that cannot commit until a `@defer`red RSC field arrives

A client navigation (a transition) renders a handed-off client fragment whose
`@defer`red part holds an RSC field, with no Suspense boundary on the new page:
the navigation cannot commit until the deferred part (300 ms) and its value
arrive.
The deferred chunk reaches the Store when it arrives, not when a reader
commits, so the suspended reader resolves (and then its value, a Server
Component that finishes 200 ms later) and the navigation commits.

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
  async email(): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return "ada-private@example.com";
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Card Badge

```tsx title="CardBadge.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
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

export async function CardBadge(props: {
  user: CardBadge_user$key;
  args: { label: string };
}): Promise<ReactNode> {
  const user = useServerFragment(badgeFragment, props.user);
  await new Promise((resolve) => setTimeout(resolve, 200));
  return (
    <em>
      {props.args.label}: {user.email?.length}
    </em>
  );
}
```

## Card

```tsx title="Card.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { Card_user$key } from "./__generated__/Card_user.graphql";
import type { CardLate_user$key } from "./__generated__/CardLate_user.graphql";

function Late(props: { user: CardLate_user$key }) {
  const user = useFragment(
    graphql`
      fragment CardLate_user on User {
        badge: cardBadge(label: "Late")
      }
    `,
    props.user,
  );
  return <span>{user.badge}</span>;
}

export default function Card(props: { user: Card_user$key }) {
  const user = useFragment(
    graphql`
      fragment Card_user on User {
        name
        ...CardLate_user @defer(label: "late")
      }
    `,
    props.user,
  );
  return (
    <aside>
      {user.name}
      <Late user={user} />
    </aside>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Card from "./Card";
import Hydrated from "./Hydrated";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page(props: { searchParams: { view?: string } }) {
  if (props.searchParams.view !== "card") {
    return <main><p>Home</p><Hydrated /></main>;
  }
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
  return <main>{data.viewer != null ? <Card user={data.viewer.card} /> : null}</main>;
}
```

## Hydrated

```tsx title="Hydrated.tsx"
"use client";

import { useEffect, useState } from "react";

export default function Hydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  return hydrated ? <p>Hydrated</p> : null;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Hydrated"
navigate "?view=card"
wait "Late: 23"
count "Home" 0
```
