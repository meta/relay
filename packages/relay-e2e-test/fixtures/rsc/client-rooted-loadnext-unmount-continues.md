# Unmounting a paginating reader does not cancel its pending client-rooted loadNext

A handed-off connection whose edges select a `RelayRscValue` field. `loadNext`
starts the client-rooted pagination query; its page waits for the `page2` gate.
The paginating component unmounts while the page is pending, then mounts again
after the gate opens. The request is not cancelled: the page lands in the
Store while no reader is mounted, and the remounted reader shows it.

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

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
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
  { id: "1", name: "Ada" },
  { id: "2", name: "Grace" },
  { id: "3", name: "Linus" },
  { id: "4", name: "Barbara" },
];

/** @gqlQueryField */
export async function people(args: { first: Int; after?: string | null }): Promise<UserConnection> {
  if (args.after != null) {
    await waitForGate("page2");
    console.log("resolved page 2");
  }
  const start = args.after == null ? 0 : Number(args.after) + 1;
  const page = PEOPLE.slice(start, start + args.first);
  return {
    edges: page.map((node, index) => ({ cursor: String(start + index), node })),
    pageInfo: {
      hasNextPage: start + page.length < PEOPLE.length,
      hasPreviousPage: start > 0,
      startCursor: page.length > 0 ? String(start) : null,
      endCursor: page.length > 0 ? String(start + page.length - 1) : null,
    },
  };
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

export function PersonCard(props: {
  user: PersonCard_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(personCardFragment, props.user);
  return <span>Person: {user.name}</span>;
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import PeopleList from "./PeopleList";
import Toggle from "./Toggle";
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
      <Toggle>
        <PeopleList query={data.people} />
      </Toggle>
    </main>
  );
}
```

## Toggle

```tsx title="Toggle.tsx"
"use client";

import { useState, type ReactNode } from "react";

export default function Toggle(props: { children: ReactNode }) {
  const [shown, setShown] = useState(true);
  return (
    <div>
      <button onClick={() => setShown(false)}>Hide</button>
      <button onClick={() => setShown(true)}>Show</button>
      {shown ? props.children : <p>Hidden</p>}
    </div>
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

export default function PeopleList(props: { query: PeopleList_query$key }) {
  const { data, hasNext, loadNext } = usePaginationFragment<
    PeopleListPaginationQuery,
    PeopleList_query$key
  >(
    graphql`
      fragment PeopleList_query on Query
      @refetchable(queryName: "PeopleListPaginationQuery")
      @argumentDefinitions(
        count: { type: "Int", defaultValue: 2 }
        cursor: { type: "String" }
      ) {
        people(first: $count, after: $cursor) @connection(key: "PeopleList_people") {
          edges {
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
  return (
    <section>
      <ul>
        {data.people?.edges?.map((edge) =>
          edge?.node == null ? null : <li key={edge.node.id}>{edge.node.card}</li>,
        )}
      </ul>
      {hasNext ? <button onClick={() => loadNext(2)}>Load more</button> : <p>End of list</p>}
    </section>
  );
}
```

## Steps

```steps
wait "Person: Grace"
click button "Load more"
click button "Hide"
wait "Hidden"
release "page2"
click button "Show"
wait "Person: Grace"
wait "Person: Linus"
requests "POST /graphql" 1
```
