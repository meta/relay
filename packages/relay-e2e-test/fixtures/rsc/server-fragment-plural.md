# A Server Component Reads a Plural Server Fragment

A Server Component reads a list of user references with a `@server` fragment
marked `@relay(plural: true)`, as a client component reads one with
`useFragment`. The list joins the results of two server queries: the team
query's users, one of them null, and the friends query's users, whose
fragment data is deferred and arrives later. Each item is read for the query
that delivered it, so the list waits for the friends' data although the team
query has completed. It skips the null reference, as `useFragment` does, and
keeps the order. Each user's client fragment is handed off by its own query.
Each user's RSC field `userCard` renders as an unkeyed sibling whose key
names its user, so when the team query returns its users in the other order,
each card keeps its client component's identity (its `useId` value moves
with it).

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

A friend's `name` waits for the `friends` gate, which keeps the friends
query's deferred payload back. The schema declares `@defer` so the Relay
compiler accepts it.

```ts title="server.ts"
import { ID } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID;

  constructor(id: string, private userName: string, private slow: boolean) {
    this.id = id;
  }

  /** @gqlField */
  async name(): Promise<string> {
    if (this.slow) {
      await waitForGate("friends");
    }
    return this.userName;
  }
}

/** @gqlType */
type Viewer = {
  /** @gqlField */
  friends: User[];
};

/** @gqlQueryField */
export function team(args: { reverse: boolean }): Array<User | null> {
  const users = [new User("1", "Ada", false), null, new User("2", "Grace", false)];
  return args.reverse ? users.reverse() : users;
}

/** @gqlQueryField */
export function viewer(): Viewer {
  return { friends: [new User("3", "Linus", true)] };
}
```

## User Card

```tsx title="UserCard.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import Identity from "./Identity";
import type { UserCard_user$key } from "./__generated__/UserCard_user.graphql";

/**
 * @relayField User.userCard: RelayRscValue
 * @rootFragment UserCard_user
 */
const userCardFragment = graphql`
  fragment UserCard_user on User @server {
    name
  }
`;

export function UserCard(props: {
  user: UserCard_user$key;
  args: Record<string, never>;
}): ReactNode {
  const user = useServerFragment(userCardFragment, props.user);
  return (
    <li>
      Card of {user.name} <Identity />
    </li>
  );
}
```

## Identity

```tsx title="Identity.tsx"
"use client";

import { useId } from "react";

export default function Identity() {
  return <span>id {useId()}</span>;
}
```

## User Badge

```tsx title="UserBadge.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { UserBadge_user$key } from "./__generated__/UserBadge_user.graphql";

export default function UserBadge(props: { user: UserBadge_user$key }) {
  const user = useFragment(
    graphql`
      fragment UserBadge_user on User {
        name
      }
    `,
    props.user,
  );
  return <li>Badge of {user.name}</li>;
}
```

## User List

```tsx title="UserList.tsx"
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import UserBadge from "./UserBadge";
import type { UserList_users$key } from "./__generated__/UserList_users.graphql";

export default function UserList(props: {
  users: ReadonlyArray<UserList_users$key[number] | null | undefined>;
}) {
  const users = useServerFragment(
    graphql`
      fragment UserList_users on User @server @relay(plural: true) {
        id
        name
        userCard
        ...UserBadge_user @alias(as: "badge")
      }
    `,
    props.users,
  );
  return (
    <section>
      <p>Users: {users.map((user) => user.name).join(", ")}</p>
      <ul>{users.map((user) => user.userCard)}</ul>
      <ul>
        {users.map((user) => (
          <UserBadge key={user.id} user={user.badge} />
        ))}
      </ul>
    </section>
  );
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import UserList from "./UserList";
import type { PageFriendsQuery } from "./__generated__/PageFriendsQuery.graphql";
import type { PageTeamQuery } from "./__generated__/PageTeamQuery.graphql";

export default async function Page(props: {
  searchParams: { reverse?: string };
}) {
  const [team, friends] = await Promise.all([
    serverQuery<PageTeamQuery>(
      graphql`
        query PageTeamQuery($reverse: Boolean!) @server {
          team(reverse: $reverse) {
            ...UserList_users
          }
        }
      `,
      { reverse: props.searchParams.reverse === "1" },
    ),
    serverQuery<PageFriendsQuery>(
      graphql`
        query PageFriendsQuery @server {
          viewer {
            friends {
              ...UserList_users @defer(label: "friends")
            }
          }
        }
      `,
      {},
    ),
  ]);
  return (
    <main>
      <Suspense fallback={<p>Loading users...</p>}>
        <UserList
          users={[...(team.team ?? []), ...(friends.viewer?.friends ?? [])]}
        />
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
wait "Loading users..."
release "friends"
wait "Users: Ada, Grace, Linus"
wait "Badge of Linus"
eval "document.querySelector('ul').textContent"
navigate "?reverse=1"
wait "Users: Grace, Ada, Linus"
```
