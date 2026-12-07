# A streamed handoff does not bring back the route's fallback

A server query hands off a client fragment that streams a list
(`@stream(initialCount: 1)`) whose items select a `RelayRscValue` field, under
one route-level Suspense boundary. The later items' cards are async Server
Components that finish a little after their item: each streamed handoff chunk
reaches the browser while its card's Flight row has not. Relay publishes the
chunk in a transition, so React keeps the revealed list until the card has
arrived: the route's fallback is never shown again.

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

People after the first wait for the `items` gate, so their handoff chunks
arrive after the page has hydrated.

```ts title="server.ts"
import { ID, Int } from "grats";
import { waitForGate } from "../RelayRscHost";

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
    if (this.id !== "1") {
      await waitForGate("items");
    }
    return this.personName;
  }
}

/** @gqlQueryField */
export function people(): User[] {
  return ["P1", "P2", "P3", "P4"].map((name, index) => new User(String(index + 1), name));
}
```

## Person Card

The cards after the first finish 300 ms after their item.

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
  if (Number(user.id) > 1) {
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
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
import RouteFallback, { FallbackCount } from "./RouteFallback";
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
      <Suspense fallback={<RouteFallback />}>
        <PeopleList query={data.people} />
      </Suspense>
    </main>
  );
}
```

## People List

```tsx title="PeopleList.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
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
  return (
    <ul>
      {data.people?.map((person) =>
        person == null ? null : <li key={person.id}>{person.card}</li>,
      )}
    </ul>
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
wait "Person: P1"
release "items"
wait "Person: P4"
wait "Route fallbacks: 0"
```
