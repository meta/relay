# Streamed client-rooted RSC field elements keep their identity across a reorder

The first response lists Ada, Grace, Linus; later responses list Grace, Ada,
Linus. Only the first item arrives in the initial payload; the rest are
`@stream` items. Each card holds a client counter. Grace first arrives as a
streamed item, then in the refetch's initial payload, and stays mounted
throughout (the refetch runs in a transition): her count must survive.

## Relay Config

```json title="relay.config.json"
{
  "src": "./",
  "schema": "./schema.graphql",
  "language": "typescript",
  "persistConfig": {
    "file": "./persisted-queries.json"
  },
  "featureFlags": {
    "enable_relay_rsc": true
  },
  "relayRsc": {
    "mode": "cometjs"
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

/** @gqlDirective on FIELD */
export function stream(args: {
  label?: string | null;
  initialCount: Int;
  if?: boolean | null;
}) {}

/** @gqlType */
class User {
  constructor(
    /** @gqlField */
    public id: ID,
    /** @gqlField */
    public name: string,
  ) {}
}

/** @gqlType */
class Team {
  /** @gqlField */
  id: ID = "team";
  /** @gqlField */
  members(): User[] {
    const ada = new User("ada", "Ada");
    const grace = new User("grace", "Grace");
    const linus = new User("linus", "Linus");
    return state.reorder ? [grace, ada, linus] : [ada, grace, linus];
  }
}

const state = { reorder: false };

/** @gqlMutationField */
export function reorder(): boolean {
  state.reorder = true;
  return true;
}

/** @gqlQueryField */
export function team(): Team {
  return new Team();
}
```

## Counter

```tsx title="Counter.tsx"
"use client";

import { useState } from "react";

export default function Counter(props: { label: string }) {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{props.label}: {count}</button>;
}
```

## Member Card

```tsx title="MemberCard.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import Counter from "./Counter";
import type { MemberCard_user$key } from "./__generated__/MemberCard_user.graphql";

/**
 * @relayField User.memberCard: RelayRscValue
 * @rootFragment MemberCard_user
 */
const memberCardFragment = graphql`
  fragment MemberCard_user on User @server {
    name
  }
`;

export function MemberCard(props: {
  user: MemberCard_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(memberCardFragment, props.user);
  return <Counter label={user.name} />;
}
```

## Page

```tsx title="Page.tsx"
import TeamRoster from "./TeamRoster";

export default function Page() {
  return (
    <main>
      <TeamRoster />
    </main>
  );
}
```

## Team Roster

```tsx title="TeamRoster.tsx"
"use client";

import { Suspense, startTransition, useState } from "react";
import { useLazyLoadQuery, useMutation } from "react-relay";
import { graphql } from "relay-runtime";
import type { TeamRosterQuery } from "./__generated__/TeamRosterQuery.graphql";

function Roster(props: { fetchKey: number }) {
  const data = useLazyLoadQuery<TeamRosterQuery>(
    graphql`
      query TeamRosterQuery {
        team {
          members @stream(initialCount: 1) {
            id
            card: memberCard
          }
        }
      }
    `,
    {},
    { fetchKey: props.fetchKey, fetchPolicy: props.fetchKey === 0 ? "store-or-network" : "network-only" },
  );
  const members = data.team?.members ?? [];
  return (
    <div>
      <p>Order: {members.map((member) => member?.id).join(",")}</p>
      <ul>
        {members.map((member) => (member == null ? null : <li key={member.id}>{member.card}</li>))}
      </ul>
    </div>
  );
}

export default function TeamRoster() {
  const [fetchKey, setFetchKey] = useState(0);
  const [reordered, setReordered] = useState(false);
  const [commit] = useMutation(graphql`
    mutation TeamRosterReorderMutation {
      reorder
    }
  `);
  return (
    <section>
      <button onClick={() => commit({ variables: {}, onCompleted: () => setReordered(true) })}>Reorder</button>
      <p>Reordered: {String(reordered)}</p>
      <button onClick={() => startTransition(() => setFetchKey(fetchKey + 1))}>Refetch</button>
      <Suspense fallback={<p>Loading team...</p>}>
        <Roster fetchKey={fetchKey} />
      </Suspense>
    </section>
  );
}
```

## Steps

```steps
wait "Order: ada,grace,linus"
wait "Linus: 0"
click button "Grace: 0"
wait "Grace: 1"
click button "Reorder"
wait "Reordered: true"
click button "Refetch"
wait "Order: grace,ada,linus"
wait "Linus: 0"
wait "Grace: 1"
```
