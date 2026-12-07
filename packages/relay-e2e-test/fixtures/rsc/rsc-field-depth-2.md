# depth-2 S→C→S nesting

Level i is
the RSC field `l<i>`, whose root fragment hands the next user to the client
fragment `C<i>_user`, which selects the RSC field `l<i+1>`: 2 server levels
and 1 client levels, all data present.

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
class User {
  constructor(public depth: number) {}
  /** @gqlField */
  id(): ID {
    return "u" + this.depth;
  }
  /** @gqlField */
  name(): string {
    return "User" + this.depth;
  }
  /** @gqlField */
  next(): User {
    return new User(this.depth + 1);
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User(0);
}
```

## L0

```tsx title="L0.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C0 from "./C0";
import type { L0_user$key } from "./__generated__/L0_user.graphql";

/**
 * @relayField User.l0: RelayRscValue
 * @rootFragment L0_user
 */
const fragment = graphql`
  fragment L0_user on User @server {
    name
    next {
      ...C0_user @alias(as: "card")
    }
  }
`;

export function L0(props: { user: L0_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C0 user={user.next!.card} /></section>;
}
```

## C0

```tsx title="C0.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C0_user$key } from "./__generated__/C0_user.graphql";

export default function C0(props: { user: C0_user$key }) {
  const user = useFragment(
    graphql`
      fragment C0_user on User {
        name
        l1
      }
    `,
    props.user,
  );
  return <div>{user.l1}</div>;
}
```

## L1

```tsx title="L1.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { L1_user$key } from "./__generated__/L1_user.graphql";

/**
 * @relayField User.l1: RelayRscValue
 * @rootFragment L1_user
 */
const fragment = graphql`
  fragment L1_user on User @server {
    name
  }
`;

export function L1(props: { user: L1_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><b>deepest: {user.name}</b></section>;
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
          l0
        }
      }
    `,
    {},
  );
  return <main>{data.viewer?.l0}</main>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "deepest: User1"
outlined-rows 1
navigate "?again=1"
wait "deepest: User1"
outlined-rows 1
```
