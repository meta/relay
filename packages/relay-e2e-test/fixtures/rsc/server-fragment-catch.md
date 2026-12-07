# A Caught Field in a Server Fragment

A `@throwOnFieldError` server fragment catches one failing field with
`@catch`. The Server Component renders the fragment, its other fields
included, instead of failing, and passes the caught result to a Client
Component, which receives it through React Flight as the server read it.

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
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  karma(): Int {
    throw new Error("Karma service unavailable");
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Profile

```tsx title="Profile.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import KarmaBadge from "./KarmaBadge";
import type { Profile_user$key } from "./__generated__/Profile_user.graphql";

export default function Profile(props: { user: Profile_user$key }): ReactNode {
  const user = useServerFragment(
    graphql`
      fragment Profile_user on User @server @throwOnFieldError {
        name
        karma @catch
      }
    `,
    props.user,
  );
  return (
    <main>
      <h1>{user.name}</h1>
      <p>{user.karma.ok ? "Karma read" : "Karma caught on the server"}</p>
      <KarmaBadge karma={user.karma} />
    </main>
  );
}
```

## Karma Badge

```tsx title="KarmaBadge.tsx"
"use client";

import type { Result } from "relay-runtime";

export default function KarmaBadge(props: {
  karma: Result<number | null | undefined, unknown>;
}) {
  return props.karma.ok ? (
    <p>Karma: {props.karma.value}</p>
  ) : (
    <p>Karma failed: {JSON.stringify(props.karma.errors)}</p>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Profile from "./Profile";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...Profile_user
        }
      }
    `,
    {},
  );
  return data.viewer == null ? <p>No viewer</p> : <Profile user={data.viewer} />;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Karma caught on the server"
wait "Karma failed"
```
