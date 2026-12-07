# Server Query Hands Off a Deferred Fragment graphql-js Leaves Out, to Two Roots

Two client fragments that a `@server` query hands off each defer a fragment
that reads the user's `name`. The query also selects `name` outside them, so
graphql-js sends `name` in its first result and leaves both deferred fragments
out of its responses: no `@defer` payload for them ever arrives. The handoff
reads each root's deferred data from the server's Store instead, so both
roots show the name.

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

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import FirstCard from "./FirstCard";
import SecondCard from "./SecondCard";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          name
          ...FirstCard_user @alias(as: "first")
          ...SecondCard_user @alias(as: "second")
        }
      }
    `,
    {},
  );
  const viewer = data.viewer;
  if (viewer == null) {
    return <p>No viewer</p>;
  }
  return (
    <main>
      <FirstCard user={viewer.first} />
      <SecondCard user={viewer.second} />
    </main>
  );
}
```

## First Card

```tsx title="FirstCard.tsx"
"use client";

import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import FirstName from "./FirstName";
import type { FirstCard_user$key } from "./__generated__/FirstCard_user.graphql";

export default function FirstCard(props: { user: FirstCard_user$key }) {
  const user = useFragment(
    graphql`
      fragment FirstCard_user on User {
        ...FirstName_user @defer(label: "FirstName")
      }
    `,
    props.user,
  );
  return (
    <Suspense fallback={<p>Loading first name</p>}>
      <FirstName user={user} />
    </Suspense>
  );
}
```

## First Name

```tsx title="FirstName.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { FirstName_user$key } from "./__generated__/FirstName_user.graphql";

export default function FirstName(props: { user: FirstName_user$key }) {
  const user = useFragment(
    graphql`
      fragment FirstName_user on User {
        name
      }
    `,
    props.user,
  );
  return <p>First: {user.name}</p>;
}
```

## Second Card

```tsx title="SecondCard.tsx"
"use client";

import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import SecondName from "./SecondName";
import type { SecondCard_user$key } from "./__generated__/SecondCard_user.graphql";

export default function SecondCard(props: { user: SecondCard_user$key }) {
  const user = useFragment(
    graphql`
      fragment SecondCard_user on User {
        ...SecondName_user @defer(label: "SecondName")
      }
    `,
    props.user,
  );
  return (
    <Suspense fallback={<p>Loading second name</p>}>
      <SecondName user={user} />
    </Suspense>
  );
}
```

## Second Name

```tsx title="SecondName.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { SecondName_user$key } from "./__generated__/SecondName_user.graphql";

export default function SecondName(props: { user: SecondName_user$key }) {
  const user = useFragment(
    graphql`
      fragment SecondName_user on User {
        name
      }
    `,
    props.user,
  );
  return <p>Second: {user.name}</p>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "First: Ada"
wait "Second: Ada"
```
