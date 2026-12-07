# A streamed client-rooted page's completion commits with its last payload

A handed-off client pagination fragment streams its edges, and each edge
renders an RSC value with no Suspense boundary of its own. After hydration the
list calls `loadNext(2)`; the new edges' values finish 300 ms after their
edges. The last payload and the operation's completion arrive together, and
`deliverClientOperation` delivers both in a transition, so React commits them
together: no commit shows `isLoadingNext` false with the new edges still
missing (`TornProbe` counts such commits), even though the last edge's value
is still on its way when the completion arrives.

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
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FIELD */
export function stream(args: {
  label?: string | null;
  initialCount: Int;
  if?: boolean | null;
}) {}

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
};

/** @gqlType */
class UserEdge {
  /** @gqlField */
  cursor: string;
  constructor(cursor: string, private person: User, private gated: boolean) {
    this.cursor = cursor;
  }
  /**
   * The first page's streamed edges wait for the `stream` gate, so the
   * handoff's first payload holds only the first edge.
   * @gqlField
   */
  async node(): Promise<User> {
    if (this.gated) {
      await waitForGate("stream");
    }
    return this.person;
  }
}

/** @gqlType */
type PageInfo = {
  /** @gqlField */
  hasNextPage: boolean;
  /** @gqlField */
  hasPreviousPage: boolean;
  /** @gqlField */
  startCursor: string | null;
  /** @gqlField */
  endCursor: string | null;
};

/** @gqlType */
type UserConnection = {
  /** @gqlField */
  edges: UserEdge[];
  /** @gqlField */
  pageInfo: PageInfo;
};

const PEOPLE: User[] = ["P1", "P2", "P3", "P4", "P5", "P6"].map((name, index) => ({
  id: String(index + 1),
  name,
}));

/** @gqlQueryField */
export function people(args: { first: Int; after?: string | null }): UserConnection {
  const start = args.after == null ? 0 : Number(args.after) + 1;
  const page = PEOPLE.slice(start, start + args.first);
  return {
    edges: page.map(
      (node, index) =>
        new UserEdge(String(start + index), node, args.after == null && index > 0),
    ),
    pageInfo: {
      hasNextPage: start + page.length < PEOPLE.length,
      hasPreviousPage: start > 0,
      startCursor: page.length > 0 ? String(start) : null,
      endCursor: page.length > 0 ? String(start + page.length - 1) : null,
    },
  };
}

/** @gqlQueryField */
export function other(): User {
  return { id: "other", name: "Zed" };
}
```

## Person Card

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
    name
  }
`;

async function Settled(props: { name: string }): Promise<ReactNode> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return <span>Person: {props.name}</span>;
}

export function PersonCard(props: {
  user: PersonCard_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(personCardFragment, props.user);
  const name = user.name ?? "";
  // The first page renders at once; later pages resolve after their edges.
  return ["P1", "P2", "P3"].includes(name) ? (
    <span>Person: {name}</span>
  ) : (
    <Settled name={name} />
  );
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import { FallbackCount, FallbackProbe } from "./FallbackProbe";
import { TornCount } from "./TornProbe";
import OtherName from "./OtherName";
import PeopleList from "./PeopleList";
import type { PageOtherQuery } from "./__generated__/PageOtherQuery.graphql";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page(props: { searchParams: { view?: string } }) {
  if (props.searchParams.view === "other") {
    const data = await serverQuery<PageOtherQuery>(
      graphql`
        query PageOtherQuery @server {
          other {
            ...OtherName_user @alias(as: "name")
          }
        }
      `,
      {},
    );
    if (data.other == null) {
      return <p>No other user</p>;
    }
    return (
      <main>
        <OtherName user={data.other.name} />
      </main>
    );
  }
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
      <TornCount />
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

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePaginationFragment } from "react-relay";
import { graphql } from "relay-runtime";
import { markListMounted } from "./FallbackProbe";
import { noteTornCommit } from "./TornProbe";
import type { PeopleList_query$key } from "./__generated__/PeopleList_query.graphql";
import type { PeopleListPaginationQuery } from "./__generated__/PeopleListPaginationQuery.graphql";

export default function PeopleList(props: { query: PeopleList_query$key }) {
  const { data, hasNext, isLoadingNext, loadNext } = usePaginationFragment<
    PeopleListPaginationQuery,
    PeopleList_query$key
  >(
    graphql`
      fragment PeopleList_query on Query
      @refetchable(queryName: "PeopleListPaginationQuery")
      @argumentDefinitions(
        count: { type: "Int", defaultValue: 3 }
        cursor: { type: "String" }
      ) {
        people(first: $count, after: $cursor) @connection(key: "PeopleList_people") {
          edges @stream(label: "PeopleListEdges", initialCount: 1) {
            node {
              id
              card: personCard
            }
          }
        }
      }
    `,
    props.query,
  );
  const edges = data.people?.edges ?? [];
  const count = edges.length;
  useEffect(() => {
    markListMounted();
  }, []);
  const started = useRef(false);
  useEffect(() => {
    if (count === 3 && hasNext && !isLoadingNext) {
      started.current = true;
      loadNext(2);
    }
  }, [count, hasNext, isLoadingNext, loadNext]);
  useLayoutEffect(() => {
    if (started.current && !isLoadingNext && count < 5) {
      noteTornCommit();
    }
  });
  return (
    <section>
      <p>Edges: {count}</p>
      <ul>
        {edges.map((edge) =>
          edge?.node == null ? null : <li key={edge.node.id}>{edge.node.card}</li>,
        )}
      </ul>
    </section>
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

## Torn Probe

```tsx title="TornProbe.tsx"
"use client";

import { useSyncExternalStore } from "react";

let torn = 0;
const listeners = new Set<() => void>();

export function noteTornCommit() {
  torn += 1;
  listeners.forEach((listener) => listener());
}

export function TornCount() {
  const value = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => torn,
    () => 0,
  );
  return <p>{`Torn commits: ${value}`}</p>;
}
```

## Other Name

```tsx title="OtherName.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { OtherName_user$key } from "./__generated__/OtherName_user.graphql";

export default function OtherName(props: { user: OtherName_user$key }) {
  const user = useFragment(
    graphql`
      fragment OtherName_user on User {
        name
      }
    `,
    props.user,
  );
  return <h1>Other: {user.name}</h1>;
}
```

## Hosts

```hosts
cometjs
```

## Steps

```steps
release "stream"
wait "Person: P3"
wait "Person: P5"
wait "Edges: 5"
count "Torn commits: 0" 1
count "Fallbacks after mount: 0" 1
```
