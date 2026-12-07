# An RSC field inside a nested provider-backed `@module` fragment

As in `nested-module-providers`, but the nested `FancyBadge` branch's fragment
selects an RSC field, `badgePanel`, whose Server Component reads a server-only
field. The nested branch loads its client-safe normalization; the server-only
field never reaches the browser.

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
  /** @gqlField */
  secret: string;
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
        badge: { __typename: "FancyBadge", label: "gold", secret: "gold-secret-only-the-server-reads" },
      },
      {
        __typename: "PlainTextRenderer",
        plaintext: "Grace",
        badge: { __typename: "FancyBadge", label: "silver", secret: "silver-secret-only-the-server-reads" },
      },
    ],
  };
}
```

## Badge Panel

The RSC field's Server Component.

```tsx title="BadgePanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { BadgePanel_badge$key } from "./__generated__/BadgePanel_badge.graphql";

/**
 * @relayField FancyBadge.badgePanel: RelayRscValue
 * @rootFragment BadgePanel_badge
 */
const badgePanelFragment = graphql`
  fragment BadgePanel_badge on FancyBadge @server {
    label
    secret
  }
`;

export function BadgePanel(props: { badge: BadgePanel_badge$key }): ReactNode {
  const badge = useServerFragment(badgePanelFragment, props.badge);
  return (
    <aside>
      Panel for {badge.label}, secret of {badge.secret?.length} characters
    </aside>
  );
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
          ...FancyBadgeView_badge @module(name: "./FancyBadgeView")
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
          ...FancyBadgeView_badge @module(name: "./FancyBadgeView")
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

## Fancy Badge

```tsx title="FancyBadgeView.tsx"
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function FancyBadgeView(props: any) {
  const data = useFragment(
    graphql`
      fragment FancyBadgeView_badge on FancyBadge {
        label
        panel: badgePanel
      }
    `,
    props.badge,
  );
  return (
    <span>
      Badge: {data.label}
      {data.panel}
    </span>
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
wait "Badge: gold"
wait "Panel for gold, secret of 33 characters"
wait "Panel for silver, secret of 35 characters"
wire-excludes "only-the-server-reads"
```
