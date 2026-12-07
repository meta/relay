# Server Query Hands Off a Deferred Fragment for Each List Row

A `@server` query hands off a client fragment that defers a fragment on each
row of a list. Each row's deferred payload arrives on its own, at a path that
ends at the row's index in the list. The first row's payload arrives while
the second row's is still on its way, so the first row's detail shows while
the request is still open, before the second row's arrives.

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

The second row's `detail` waits for the `slow` gate, which keeps the request
open. The schema declares `@defer` so the Relay compiler accepts it.

```ts title="server.ts"
import { ID } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class Row {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  title: string;

  constructor(id: string, title: string, private slow: boolean) {
    this.id = id;
    this.title = title;
  }

  /** @gqlField */
  async detail(): Promise<string> {
    if (this.slow) {
      await waitForGate("slow");
    }
    return `${this.title} detail`;
  }
}

/** @gqlType */
type Viewer = {
  /** @gqlField */
  rows: Row[];
};

/** @gqlQueryField */
export function viewer(): Viewer {
  return { rows: [new Row("1", "First", false), new Row("2", "Second", true)] };
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import RowList from "./RowList";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...RowList_viewer @alias(as: "rows")
        }
      }
    `,
    {},
  );
  const viewer = data.viewer;
  if (viewer == null) {
    return <p>No viewer</p>;
  }
  return (
    <main>
      <RowList viewer={viewer.rows} />
    </main>
  );
}
```

## Row List

```tsx title="RowList.tsx"
"use client";

import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import RowDetail from "./RowDetail";
import type { RowList_viewer$key } from "./__generated__/RowList_viewer.graphql";

export default function RowList(props: { viewer: RowList_viewer$key }) {
  const viewer = useFragment(
    graphql`
      fragment RowList_viewer on Viewer {
        rows {
          id
          title
          ...RowDetail_row @defer(label: "RowDetail")
        }
      }
    `,
    props.viewer,
  );
  return (
    <ul>
      {(viewer.rows ?? []).map((row) => (
        <li key={row.id}>
          <span>{row.title}</span>
          <Suspense fallback={<span>Loading {row.title} detail</span>}>
            <RowDetail row={row} />
          </Suspense>
        </li>
      ))}
    </ul>
  );
}
```

## Row Detail

```tsx title="RowDetail.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { RowDetail_row$key } from "./__generated__/RowDetail_row.graphql";

export default function RowDetail(props: { row: RowDetail_row$key }) {
  const row = useFragment(
    graphql`
      fragment RowDetail_row on Row {
        detail
      }
    `,
    props.row,
  );
  return <span>Detail: {row.detail}</span>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Detail: First detail"
wait "Loading Second detail"
release "slow"
wait "Detail: Second detail"
```
