# A handed-off client fragment whose only RSC field is deferred

The client fragment's initial data has no RSC field; its `@defer`red part holds
the only one. The handoff delivers the field's value when that part arrives,
and the card shows its fallback until then.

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
  async email(): Promise<string> {
    await waitForGate("late");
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

export function CardBadge(props: {
  user: CardBadge_user$key;
  args: { label: string };
}): ReactNode {
  const user = useServerFragment(badgeFragment, props.user);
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

import { Suspense } from "react";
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
      <Suspense fallback={<span>Loading late badge...</span>}>
        <Late user={user} />
      </Suspense>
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
  return <main>{data.viewer != null ? <Card user={data.viewer.card} /> : null}</main>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Loading late badge..."
release "late"
wait "Late: 23"
```
