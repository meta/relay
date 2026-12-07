# One RSC field read through two list items

Two users in a list share one record, whose RSC field `sharedPanel` the page
renders once per user, as siblings with no keys of its own. Each element's
key names its read site by the list item's record, so the two keys differ (no
duplicate-key warning). The same query run again (same owner) returns the
users in the other order: each element keeps its key, so React moves it with
its user, and the client component inside it keeps its identity (its `useId`
value moves too).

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
type Shared = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
};

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  shared: Shared;
};

const SHARED: Shared = { id: "S", name: "Common" };

let requests = 0;

/** @gqlQueryField */
export function users(): Array<User> {
  requests++;
  const users = [
    { id: "A", shared: SHARED },
    { id: "B", shared: SHARED },
  ];
  return requests % 2 === 0 ? users.reverse() : users;
}
```

## Shared Panel

```tsx title="SharedPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import Identity from "./Identity";
import type { SharedPanel_shared$key } from "./__generated__/SharedPanel_shared.graphql";

/**
 * @relayField Shared.sharedPanel: RelayRscValue
 * @rootFragment SharedPanel_shared
 */
const sharedPanelFragment = graphql`
  fragment SharedPanel_shared on Shared @server {
    name
  }
`;

export function SharedPanel(props: {
  shared: SharedPanel_shared$key;
  args: Record<string, never>;
}): ReactNode {
  const shared = useServerFragment(sharedPanelFragment, props.shared);
  return (
    <li>
      Panel of {shared.name} <Identity />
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

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        users {
          id
          shared {
            panel: sharedPanel
          }
        }
      }
    `,
    {},
  );
  return (
    <main>
      <p>Users: {(data.users ?? []).map(user => user?.id).join(", ")}</p>
      <ul>{(data.users ?? []).map(user => user?.shared?.panel)}</ul>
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
wait "Users: A, B"
navigate "?again=1"
wait "Users: B, A"
```
