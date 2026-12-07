# An RSC field's root fragment variable named like a root variable

The root fragment of `profileCard` declares a local argument `size`, named like
the query's root variable `$size`, and hands off a client fragment that reads
`$size`. The query reads `$size` only through that client fragment. On the
server, the root fragment's `size` (2) must not shadow the root variable (5)
that the client fragment reads, and the client fragment's `$size` counts as a
use of the query's variable. The component-only argument `tone` is passed an
explicit null, which the component receives as null rather than its default.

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
};

/** @gqlField */
export function picture(user: User, args: { size?: Int | null }): string {
  return `picture ${args.size ?? "unsized"}`;
}

/** @gqlQueryField */
export function user(args: { id: ID }): User {
  return { id: args.id };
}
```

## Profile Card

```tsx title="ProfileCard.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import ClientPicture from "./ClientPicture";
import type { ProfileCard_user$key } from "./__generated__/ProfileCard_user.graphql";

/**
 * @relayField User.profileCard(size: Int, tone: String = "quiet"): RelayRscValue
 * @rootFragment ProfileCard_user
 */
const profileCardFragment = graphql`
  fragment ProfileCard_user on User
  @argumentDefinitions(size: { type: "Int" })
  @server {
    local: picture(size: $size)
    ...ClientPicture_user @alias(as: "client")
  }
`;

export function ProfileCard(props: {
  user: ProfileCard_user$key;
  args: { tone?: string | null };
}): ReactNode {
  const user = useServerFragment(profileCardFragment, props.user);
  return (
    <section>
      <p>
        server: {user.local}, tone: {String(props.args.tone)}
      </p>
      <ClientPicture user={user.client} />
    </section>
  );
}
```

## Client Picture

```tsx title="ClientPicture.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { ClientPicture_user$key } from "./__generated__/ClientPicture_user.graphql";

export default function ClientPicture(props: { user: ClientPicture_user$key }) {
  const user = useFragment(
    graphql`
      fragment ClientPicture_user on User {
        global: picture(size: $size)
      }
    `,
    props.user,
  );
  return <p>client: {user.global}</p>;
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
      query PageQuery($size: Int) @server {
        user(id: "1") {
          card: profileCard(size: 2, tone: null)
        }
      }
    `,
    { size: 5 },
  );
  return <main>{data.user?.card}</main>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "server: picture 2, tone: null"
wait "client: picture 5"
```
