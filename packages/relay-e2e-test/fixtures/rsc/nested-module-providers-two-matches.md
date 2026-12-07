# Two nested `@match` fields that spread one fragment with different components

Two `@module` branches of a handed-off client fragment each select a nested
`@match` that spreads the same fragment, `FancyBadgeFragment_badge`, with a
different component. Each nested branch is its own document's, so the server
sends each one's providers, and each branch renders its own component.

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
/** @gqlUnion */
type NameRenderer = PlainTextRenderer | MarkdownRenderer;

/** @gqlType */
type PlainTextRenderer = {
  __typename: "PlainTextRenderer";
  /** @gqlField */
  plaintext: string;
  /** @gqlField */
  badge: Badge;
};

/** @gqlType */
type MarkdownRenderer = {
  __typename: "MarkdownRenderer";
  /** @gqlField */
  markdown: string;
  /** @gqlField */
  badge: Badge;
};

/** @gqlUnion */
type Badge = FancyBadge;

/** @gqlType */
export type FancyBadge = {
  __typename: "FancyBadge";
  /** @gqlField */
  label: string;
};

/** @gqlType */
type Viewer = {
  /** @gqlField */
  nameRenderers: NameRenderer[];
};

/** @gqlQueryField */
export function viewer(): Viewer {
  return {
    nameRenderers: [
      {
        __typename: "MarkdownRenderer",
        markdown: "**Ada**",
        badge: { __typename: "FancyBadge", label: "gold" },
      },
      {
        __typename: "PlainTextRenderer",
        plaintext: "Grace",
        badge: { __typename: "FancyBadge", label: "silver" },
      },
    ],
  };
}
```

## Module Loader

The client's `@module` loader, shared by every `MatchContainer`.

```tsx title="ModuleLoader.tsx"
import React from "react";
import MatchContainerModule from "react-relay/relay-hooks/MatchContainer";

export const MatchContainer = MatchContainerModule as unknown as React.ComponentType<any>;

const lazyCache = new Map<unknown, React.ComponentType<any>>();

export function moduleLoader(provider: unknown): React.ComponentType<any> {
  if (!lazyCache.has(provider)) {
    lazyCache.set(
      provider,
      React.lazy(provider as () => Promise<{ default: React.ComponentType<any> }>),
    );
  }
  return lazyCache.get(provider)!;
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
      <RendererCard viewer={viewer.card} />
    </main>
  );
}
```

## Renderer Card

```tsx title="RendererCard.tsx"
"use client";

import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import { MatchContainer, moduleLoader } from "./ModuleLoader";
import type { RendererCard_viewer$key } from "./__generated__/RendererCard_viewer.graphql";

export default function RendererCard(props: { viewer: RendererCard_viewer$key }) {
  const viewer = useFragment(
    graphql`
      fragment RendererCard_viewer on Viewer {
        nameRenderers {
          ...PlainTextRendererView_name @module(name: "./PlainTextRendererView")
          ...MarkdownRendererView_name @module(name: "./MarkdownRendererView")
        }
      }
    `,
    props.viewer,
  );
  return (
    <section>
      {(viewer.nameRenderers ?? []).map((renderer: any, index: number) => (
        <Suspense key={index} fallback="Loading renderer">
          <MatchContainer match={renderer} loader={moduleLoader} />
        </Suspense>
      ))}
    </section>
  );
}
```

## Markdown Renderer

```tsx title="MarkdownRendererView.tsx"
import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import { MatchContainer, moduleLoader } from "./ModuleLoader";

export default function MarkdownRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment MarkdownRendererView_name on MarkdownRenderer {
        markdown
        badge {
          ...FancyBadgeFragment_badge @module(name: "./MarkdownBadgeView")
        }
      }
    `,
    props.name,
  );
  return (
    <div>
      Markdown: {data.markdown}
      <Suspense fallback="Loading badge">
        <MatchContainer match={data.badge} loader={moduleLoader} />
      </Suspense>
    </div>
  );
}
```

## Plain Text Renderer

```tsx title="PlainTextRendererView.tsx"
import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import { MatchContainer, moduleLoader } from "./ModuleLoader";

export default function PlainTextRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment PlainTextRendererView_name on PlainTextRenderer {
        plaintext
        badge {
          ...FancyBadgeFragment_badge @module(name: "./PlainBadgeView")
        }
      }
    `,
    props.name,
  );
  return (
    <div>
      Plain: {data.plaintext}
      <Suspense fallback="Loading badge">
        <MatchContainer match={data.badge} loader={moduleLoader} />
      </Suspense>
    </div>
  );
}
```

## Badge Fragment

The fragment both nested branches spread. Both components read it through its
generated artifact.

```tsx title="FancyBadgeFragment.tsx"
import { graphql } from "relay-runtime";

graphql`
  fragment FancyBadgeFragment_badge on FancyBadge {
    label
  }
`;
```

## Markdown Badge

```tsx title="MarkdownBadgeView.tsx"
import { useFragment } from "react-relay";
import FancyBadgeFragment from "./__generated__/FancyBadgeFragment_badge.graphql";

export default function MarkdownBadgeView(props: any) {
  const data = useFragment(FancyBadgeFragment, props.badge);
  return <span>Markdown badge: {data.label}</span>;
}
```

## Plain Badge

```tsx title="PlainBadgeView.tsx"
import { useFragment } from "react-relay";
import FancyBadgeFragment from "./__generated__/FancyBadgeFragment_badge.graphql";

export default function PlainBadgeView(props: any) {
  const data = useFragment(FancyBadgeFragment, props.badge);
  return <span>Plain badge: {data.label}</span>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Markdown badge: gold"
wait "Plain badge: silver"
```
