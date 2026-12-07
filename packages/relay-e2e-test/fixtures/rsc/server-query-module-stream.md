# Server Query Hands Off a Stream Inside a Loaded @module Fragment

A Client Component's fragment, handed off by a `@server` query, selects
`@module` data whose fragment streams a list
(`items @stream(initialCount: 1)`). The server's executor has loaded the
module's normalization, so the stream's later items arrive at paths through
the module's data. The handoff sends each one to the root, and the browser's
executor appends it to the list: after hydration the page shows every item,
and so does a reader that first renders once the items arrived.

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
class ListRenderer {
  __typename = "ListRenderer" as const;
  /** @gqlField */
  items: Item[] = [
    new Item("1", "A", false),
    new Item("2", "B", true),
    new Item("3", "C", true),
  ];
}

/** @gqlType */
type PlainRenderer = {
  __typename: "PlainRenderer";
  /** @gqlField */
  plaintext: string;
};

/** @gqlUnion */
type Renderer = ListRenderer | PlainRenderer;

/** @gqlType */
type Viewer = {
  /** @gqlField */
  renderer: Renderer;
};

/** @gqlQueryField */
export function viewer(): Viewer {
  return { renderer: new ListRenderer() };
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import RendererCard from "./RendererCard";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...RendererCard_viewer @alias(as: "card")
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
      <RendererCard label="First" viewer={viewer.card} />
      <RendererCard label="Late" late viewer={viewer.card} />
    </main>
  );
}
```

## Renderer Card

A `late` card renders the fragment reference only once its button is clicked.

```tsx title="RendererCard.tsx"
"use client";

import React, { Suspense, useState } from "react";
import { useFragment } from "react-relay";
import MatchContainerModule from "react-relay/relay-hooks/MatchContainer";
import { graphql } from "relay-runtime";
import type { RendererCard_viewer$key } from "./__generated__/RendererCard_viewer.graphql";

const MatchContainer = MatchContainerModule as unknown as React.ComponentType<any>;

const lazyCache = new Map<unknown, React.ComponentType<any>>();

function moduleLoader(provider: unknown): React.ComponentType<any> {
  if (!lazyCache.has(provider)) {
    lazyCache.set(
      provider,
      React.lazy(provider as () => Promise<{ default: React.ComponentType<any> }>),
    );
  }
  return lazyCache.get(provider)!;
}

export default function RendererCard(props: {
  label: string;
  late?: boolean;
  viewer: RendererCard_viewer$key;
}) {
  const [shown, setShown] = useState(props.late !== true);
  if (!shown) {
    return <button onClick={() => setShown(true)}>Show again</button>;
  }
  return <Renderer label={props.label} viewer={props.viewer} />;
}

function Renderer(props: { label: string; viewer: RendererCard_viewer$key }) {
  const viewer = useFragment(
    graphql`
      fragment RendererCard_viewer on Viewer {
        renderer {
          ...ListRendererView_renderer @module(name: "./ListRendererView")
          ...PlainRendererView_renderer @module(name: "./PlainRendererView")
        }
      }
    `,
    props.viewer,
  );
  return (
    <section>
      <Suspense fallback={`Loading ${props.label} renderer`}>
        <MatchContainer
          match={viewer.renderer}
          loader={moduleLoader}
          props={{ label: props.label }}
        />
      </Suspense>
    </section>
  );
}
```

## List Renderer

```tsx title="ListRendererView.tsx"
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function ListRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment ListRendererView_renderer on ListRenderer {
        items @stream(label: "ListItems", initialCount: 1) {
          id
          name
        }
      }
    `,
    props.renderer,
  );
  const names = (data.items ?? []).map((item: any) => item?.name).join(", ");
  return (
    <p>
      {props.label} items: {names}
    </p>
  );
}
```

## Plain Renderer

```tsx title="PlainRendererView.tsx"
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function PlainRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment PlainRendererView_renderer on PlainRenderer {
        plaintext
      }
    `,
    props.renderer,
  );
  return (
    <p>
      {props.label} plain: {data.plaintext}
    </p>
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
wait "First items: A"
release "stream"
wait "First items: A, B, C"
click button "Show again"
wait "Late items: A, B, C"
```
