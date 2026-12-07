# A Query Variable That Filters a Handed-Off Connection Through a Fragment Argument

A `@server` query takes a required `$status` variable and passes it as an
argument to a client pagination fragment, whose `@connection` field filters
on it. A second server query of the page hands off the same fragment with the
literal status `ARCHIVED`, so the page holds two connections with one
`@connection` key that differ only in their filter. (Two spreads of one
fragment with different arguments in one operation would select one field
with conflicting arguments.) The resolver logs the arguments of every call,
so the server console records the status, page size and cursor of each
request, and it serves only the people whose status matches.

Each list loads its next page, and the first list refetches. Each step waits
for a list's whole heading, by its exact accessible name, so a shorter list
never matches a longer one. Each request
carries its own list's status: a next page appends to the connection its
handoff created, without changing the other list, and the refetch replaces
the first list's edges with its first page. Navigating with
`?status=ARCHIVED` renders the page again with the variable changed: each
new handoff sends its list whole, which replaces the client's, and both
lists now read the one connection for that key and filter, so the first
list's next page, which carries the new status, extends both.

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

/** @gqlEnum */
export type Status = "ACTIVE" | "ARCHIVED";

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
  /** @gqlField */
  status: Status;
};

/** @gqlType */
type UserEdge = {
  /** @gqlField */
  cursor: string;
  /** @gqlField */
  node: User;
};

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

const PEOPLE: User[] = [
  { id: "1", name: "Ada", status: "ACTIVE" },
  { id: "2", name: "Old1", status: "ARCHIVED" },
  { id: "3", name: "Grace", status: "ACTIVE" },
  { id: "4", name: "Old2", status: "ARCHIVED" },
  { id: "5", name: "Linus", status: "ACTIVE" },
  { id: "6", name: "Old3", status: "ARCHIVED" },
  { id: "7", name: "Margaret", status: "ACTIVE" },
];

/** @gqlQueryField */
export function people(args: {
  status: Status;
  first: Int;
  after?: string | null;
}): UserConnection {
  if (args.status !== "ACTIVE" && args.status !== "ARCHIVED") {
    throw new Error(`Unknown status: ${String(args.status)}`);
  }
  console.log(
    `people(status: ${args.status}, first: ${args.first}, after: ${args.after ?? "null"})`,
  );
  const matching = PEOPLE.filter((person) => person.status === args.status);
  const start = args.after == null ? 0 : Number(args.after) + 1;
  const page = matching.slice(start, start + args.first);
  return {
    edges: page.map((node, index) => ({ cursor: String(start + index), node })),
    pageInfo: {
      hasNextPage: start + page.length < matching.length,
      hasPreviousPage: start > 0,
      startCursor: page.length > 0 ? String(start) : null,
      endCursor: page.length > 0 ? String(start + page.length - 1) : null,
    },
  };
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import PeopleList from "./PeopleList";
import type { PageArchivedQuery } from "./__generated__/PageArchivedQuery.graphql";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page(props: { searchParams: { status?: string } }) {
  const status = props.searchParams.status === "ARCHIVED" ? "ARCHIVED" : "ACTIVE";
  const [chosen, archived] = await Promise.all([
    serverQuery<PageQuery>(
      graphql`
        query PageQuery($status: Status!) @server {
          ...PeopleList_query @alias(as: "people") @arguments(status: $status)
        }
      `,
      { status },
    ),
    serverQuery<PageArchivedQuery>(
      graphql`
        query PageArchivedQuery @server {
          ...PeopleList_query @alias(as: "people") @arguments(status: ARCHIVED)
        }
      `,
      {},
    ),
  ]);
  return (
    <main>
      <PeopleList title="Chosen" query={chosen.people} />
      <PeopleList title="Archived" query={archived.people} />
    </main>
  );
}
```

## People List

```tsx title="PeopleList.tsx"
"use client";

import { usePaginationFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { PeopleList_query$key } from "./__generated__/PeopleList_query.graphql";
import type { PeopleListPaginationQuery } from "./__generated__/PeopleListPaginationQuery.graphql";

export default function PeopleList(props: {
  title: string;
  query: PeopleList_query$key;
}) {
  const { data, hasNext, loadNext, refetch } = usePaginationFragment<
    PeopleListPaginationQuery,
    PeopleList_query$key
  >(
    graphql`
      fragment PeopleList_query on Query
      @refetchable(queryName: "PeopleListPaginationQuery")
      @argumentDefinitions(
        status: { type: "Status!" }
        count: { type: "Int", defaultValue: 2 }
        cursor: { type: "String" }
      ) {
        people(status: $status, first: $count, after: $cursor)
          @connection(key: "PeopleList_people") {
          edges {
            node {
              name
              status
            }
          }
        }
      }
    `,
    props.query,
  );
  const names = (data.people?.edges ?? []).map((edge) =>
    edge?.node == null ? "?" : `${edge.node.name} (${edge.node.status})`,
  );
  return (
    <section>
      <h2>
        {props.title}: {names.join(", ")}
      </h2>
      {hasNext ? (
        <button onClick={() => loadNext(2)}>More {props.title}</button>
      ) : null}
      <button onClick={() => refetch({}, { fetchPolicy: "network-only" })}>
        Refetch {props.title}
      </button>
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
wait heading "Chosen: Ada (ACTIVE), Grace (ACTIVE)"
wait heading "Archived: Old1 (ARCHIVED), Old2 (ARCHIVED)"
requests "POST /graphql" 0
click button "More Chosen"
wait heading "Chosen: Ada (ACTIVE), Grace (ACTIVE), Linus (ACTIVE), Margaret (ACTIVE)"
wait heading "Archived: Old1 (ARCHIVED), Old2 (ARCHIVED)"
click button "More Archived"
wait heading "Archived: Old1 (ARCHIVED), Old2 (ARCHIVED), Old3 (ARCHIVED)"
wait heading "Chosen: Ada (ACTIVE), Grace (ACTIVE), Linus (ACTIVE), Margaret (ACTIVE)"
click button "Refetch Chosen"
wait heading "Chosen: Ada (ACTIVE), Grace (ACTIVE)"
wait heading "Archived: Old1 (ARCHIVED), Old2 (ARCHIVED), Old3 (ARCHIVED)"
requests "POST /graphql" 3
navigate "?status=ARCHIVED"
wait heading "Chosen: Old1 (ARCHIVED), Old2 (ARCHIVED)"
wait heading "Archived: Old1 (ARCHIVED), Old2 (ARCHIVED)"
click button "More Chosen"
wait heading "Chosen: Old1 (ARCHIVED), Old2 (ARCHIVED), Old3 (ARCHIVED)"
wait heading "Archived: Old1 (ARCHIVED), Old2 (ARCHIVED), Old3 (ARCHIVED)"
requests "POST /graphql" 4
```
