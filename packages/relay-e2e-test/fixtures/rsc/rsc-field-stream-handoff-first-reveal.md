# Items that stream during a handoff's first reveal do not bring back its fallback

A server query hands off a client fragment that streams a list
(`@stream(initialCount: 1)`, one item every 150 ms) whose items select a
`RelayRscValue` field rendered with no Suspense boundary of its own, under one
route-level Suspense boundary. Every card is an async Server Component that
finishes 600 ms after its item, so the boundary first reveals when the first
card arrives, and the items that streamed meanwhile are published right after
that reveal, with their cards still on the way. They are published after the
reveal's commit, in a transition: React keeps the revealed list until their
cards arrive, and the boundary's fallback is never shown again.
`FallbackProbe` counts the fallback's renders after the list mounted.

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

The people stream one every 150 ms.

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
  constructor(id: string, personName: string) {
    this.id = id;
    this.personName = personName;
  }
  /** @gqlField */
  id: ID;
  personName: string;

  /** @gqlField */
  async name(): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, 150 * (Number(this.id) - 1)));
    return this.personName;
  }
}

/** @gqlQueryField */
export function people(): User[] {
  return ["P1", "P2", "P3", "P4", "P5", "P6"].map((name, index) => new User(String(index + 1), name));
}
```

## Person Card

Every card finishes 600 ms after its item, so the first reveal waits for the first card while the next items arrive.

```tsx title="PersonCard.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { PersonCard_user$key } from "./__generated__/PersonCard_user.graphql";

/**
 * @relayField User.personCard: RelayRscValue
 * @rootFragment PersonCard_user
 */
const personCardFragment = graphql`
  fragment PersonCard_user on User @server {
    id
    name
  }
`;

export async function PersonCard(props: {
  user: PersonCard_user$key;
  args: Record<never, never>;
}): Promise<ReactNode> {
  const user = useServerFragment(personCardFragment, props.user);
  await new Promise((resolve) => setTimeout(resolve, 600));
  return <span>Person: {user.name}</span>;
}
```

## Route Fallback

Counts how often the route's fallback is shown, outside the boundary.

```tsx title="RouteFallback.tsx"
"use client";

import { useEffect, useSyncExternalStore } from "react";

let shown = 0;
const listeners = new Set<() => void>();

export default function RouteFallback() {
  useEffect(() => {
    shown++;
    listeners.forEach((listener) => listener());
  }, []);
  return <p>Loading route...</p>;
}

export function FallbackCount() {
  const count = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => shown,
    () => 0,
  );
  return <p>Route fallbacks: {count}</p>;
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import PeopleList from "./PeopleList";
import { FallbackCount, FallbackProbe } from "./FallbackProbe";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        ...PeopleList_query @alias(as: "people")
      }
    `,
    {},
  );
  return (
    <main>
      <FallbackCount />
      <Suspense fallback={<FallbackProbe />}>
        <PeopleList query={data.people} />
      </Suspense>
    </main>
  );
}
```

## People List

```tsx title="PeopleList.tsx"
"use client";

import { useEffect } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import { markListMounted } from "./FallbackProbe";
import type { PeopleList_query$key } from "./__generated__/PeopleList_query.graphql";

export default function PeopleList(props: { query: PeopleList_query$key }) {
  const data = useFragment(
    graphql`
      fragment PeopleList_query on Query {
        people @stream(label: "PeopleListItems", initialCount: 1) {
          id
          card: personCard
        }
      }
    `,
    props.query,
  );
  useEffect(() => {
    markListMounted();
  }, []);
  return (
    <ul>
      {data.people?.map((person) =>
        person == null ? null : <li key={person.id}>{person.card}</li>,
      )}
    </ul>
  );
}
```

## Fallback Probe

```tsx title="FallbackProbe.tsx"
"use client";

import { useEffect, useSyncExternalStore } from "react";

let mounted = false;
let count = 0;
const listeners = new Set<() => void>();

export function markListMounted() {
  mounted = true;
}

export function FallbackProbe() {
  useEffect(() => {
    if (!mounted) return;
    count += 1;
    listeners.forEach((listener) => listener());
  }, []);
  return <p>Loading people</p>;
}

export function FallbackCount() {
  const value = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => count,
    () => 0,
  );
  return <p>{`Fallbacks after mount: ${value}`}</p>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Person: P1"
wait "Person: P6"
count "Fallbacks after mount: 0" 1
```
