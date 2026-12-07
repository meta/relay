# Two Server Queries Share a Request; the Second Root Gets the Later Stream Items

A Server Component reads one `@server` query twice with the same variables,
so both reads share one network request, and renders only the second read's
handed-off Client Component fragment, whose list streams
(`items @stream(initialCount: 1)`). The stream's later items arrive after the
handoff's first payload; the second root's handoff sends them, and the page
shows every item.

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

The items after the first wait for the `stream` gate, so the handoff's first
payload holds only the first item.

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
class Item {
  /** @gqlField */
  id: ID;

  constructor(id: string, private label: string, private gated: boolean) {
    this.id = id;
  }

  /** @gqlField */
  async name(): Promise<string> {
    if (this.gated) {
      await waitForGate("stream");
    }
    return this.label;
  }
}

/** @gqlType */
type Viewer = {
  /** @gqlField */
  items: Item[];
};

/** @gqlQueryField */
export function viewer(): Viewer {
  return {
    items: [
      new Item("1", "A", false),
      new Item("2", "B", true),
      new Item("3", "C", true),
    ],
  };
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import ItemsCard from "./ItemsCard";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

const query = graphql`
  query PageQuery @server {
    viewer {
      ...ItemsCard_viewer @alias(as: "card")
    }
  }
`;

export default async function Page() {
  const [, second] = await Promise.all([
    serverQuery<PageQuery>(query, {}),
    serverQuery<PageQuery>(query, {}),
  ]);
  const viewer = second.viewer;
  if (viewer == null) {
    return <p>No viewer</p>;
  }
  return (
    <main>
      <ItemsCard viewer={viewer.card} />
    </main>
  );
}
```

## Items Card

```tsx title="ItemsCard.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { ItemsCard_viewer$key } from "./__generated__/ItemsCard_viewer.graphql";

export default function ItemsCard(props: { viewer: ItemsCard_viewer$key }) {
  const data = useFragment(
    graphql`
      fragment ItemsCard_viewer on Viewer {
        items @stream(label: "Items", initialCount: 1) {
          id
          name
        }
      }
    `,
    props.viewer,
  );
  const names = (data.items ?? []).map(item => item?.name).join(", ");
  return <p>Items: {names}</p>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Items: A"
release "stream"
wait "Items: A, B, C"
```
