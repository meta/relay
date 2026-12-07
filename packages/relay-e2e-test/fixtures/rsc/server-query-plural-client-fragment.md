# A Handed-Off Plural Client Fragment

A `@server` query selects a list whose only selection is a plural client
fragment, so the list's items are the fragment's references, as in Relay. A
Client Component reads them all with one `useFragment()`: in the server's
order, with a repeated record read twice. The null item stays in the list of
references, and Relay's plural read skips it. The server selects the list again
for a field only it reads, which stays off the wire.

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

const ada: User = { id: "1", name: "Ada", email: "ada-private@example.com" };
const grace: User = {
  id: "2",
  name: "Grace",
  email: "grace-private@example.com",
};

/** @gqlQueryField */
export function friends(): Array<User | null> {
  return [ada, null, grace, ada];
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import FriendList from "./FriendList";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        friends {
          ...FriendList_users
        }
        withEmail: friends {
          email
        }
      }
    `,
    {},
  );
  const emails = (data.withEmail ?? []).filter((friend) => friend != null);
  return (
    <main>
      <p>The server read {emails.length} emails.</p>
      {data.friends == null ? null : <FriendList users={data.friends} />}
    </main>
  );
}
```

## Friend List

```tsx title="FriendList.tsx"
"use client";

import { useState } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { FriendList_users$key } from "./__generated__/FriendList_users.graphql";

export default function FriendList(props: {
  // The list's items are nullable.
  users: ReadonlyArray<FriendList_users$key[number] | null | undefined>;
}) {
  const users = useFragment(
    graphql`
      fragment FriendList_users on User @relay(plural: true) {
        id
        name
      }
    `,
    props.users,
  );
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <section>
      <p>
        {props.users.length} references, {users.length} friends
      </p>
      <ul>
        {users.map((user, index) => (
          <li key={index}>
            <button onClick={() => setSelected(`${user.name} (${user.id})`)}>
              {user.name}
            </button>
          </li>
        ))}
      </ul>
      <p>Selected: {selected ?? "nobody"}</p>
    </section>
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
wait "4 references, 3 friends"
click button "Grace"
wait "Selected: Grace (2)"
wire-excludes "ada-private@example.com"
```
