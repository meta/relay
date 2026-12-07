# An RSC field deferred inside a `@module` fragment of a handed-off client fragment

As in `rsc-field-under-module`, but the `MarkdownRenderer` branch's fragment
defers its RSC field: the module's own `@defer`, whose label the server learns
only once the module's normalization loads. The browser shows the branch, then
the panel; the server-only field never reaches the browser.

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
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlUnion */
type NameRenderer = PlainTextRenderer | MarkdownRenderer;

/** @gqlType */
type PlainTextRenderer = {
  __typename: "PlainTextRenderer";
  /** @gqlField */
  plaintext: string;
};

/** @gqlType */
export type MarkdownRenderer = {
  __typename: "MarkdownRenderer";
  /** @gqlField */
  markdown: string;
  draft: string;
};

/**
 * Deferred: it waits for the gate, so it arrives after the module's
 * normalization has loaded. Arriving earlier renders the same, but stock Relay
 * then logs a dev warning ("RelayPublishQueue.run ... noop") on graphql 16.
 * @gqlField
 */
export async function draftNote(renderer: MarkdownRenderer): Promise<string> {
  await waitForGate("panel");
  return renderer.draft;
}

/** @gqlType */
type Viewer = {
  /** @gqlField */
  nameRenderer: NameRenderer;
};

/** @gqlQueryField */
export function viewer(): Viewer {
  return {
    nameRenderer: {
      __typename: "MarkdownRenderer",
      markdown: "**Ada**",
      draft: "draft-only-the-server-reads",
    },
  };
}
```

## Markdown Panel

The RSC field's Server Component.

```tsx title="MarkdownPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { MarkdownPanel_renderer$key } from "./__generated__/MarkdownPanel_renderer.graphql";

/**
 * @relayField MarkdownRenderer.markdownPanel: RelayRscValue
 * @rootFragment MarkdownPanel_renderer
 */
const markdownPanelFragment = graphql`
  fragment MarkdownPanel_renderer on MarkdownRenderer @server {
    markdown
    draftNote
  }
`;

export function MarkdownPanel(props: {
  renderer: MarkdownPanel_renderer$key;
}): ReactNode {
  const renderer = useServerFragment(markdownPanelFragment, props.renderer);
  return (
    <aside>
      Panel for {renderer.markdown}, draft of {renderer.draftNote?.length} characters
    </aside>
  );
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

import React, { Suspense } from "react";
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

export default function RendererCard(props: { viewer: RendererCard_viewer$key }) {
  const viewer = useFragment(
    graphql`
      fragment RendererCard_viewer on Viewer {
        nameRenderer {
          ...PlainTextRendererView_name @module(name: "./PlainTextRendererView")
          ...MarkdownRendererView_name @module(name: "./MarkdownRendererView")
        }
      }
    `,
    props.viewer,
  );
  return (
    <section>
      <Suspense fallback="Loading renderer">
        <MatchContainer match={viewer.nameRenderer} loader={moduleLoader} />
      </Suspense>
    </section>
  );
}
```

## Markdown Renderer

```tsx title="MarkdownRendererView.tsx"
import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

function MarkdownPanelSlot(props: any) {
  const data = useFragment(
    graphql`
      fragment MarkdownRendererView_panel on MarkdownRenderer {
        panel: markdownPanel
      }
    `,
    props.name,
  );
  return <>{data.panel}</>;
}

export default function MarkdownRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment MarkdownRendererView_name on MarkdownRenderer {
        markdown
        ...MarkdownRendererView_panel @defer(label: "MarkdownRendererView_panel")
      }
    `,
    props.name,
  );
  return (
    <div>
      Markdown: {data.markdown}
      <Suspense fallback="Loading panel">
        <MarkdownPanelSlot name={data} />
      </Suspense>
    </div>
  );
}
```

## Plain Text Renderer

```tsx title="PlainTextRendererView.tsx"
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function PlainTextRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment PlainTextRendererView_name on PlainTextRenderer {
        plaintext
      }
    `,
    props.name,
  );
  return <div>Plain: {data.plaintext}</div>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Markdown: **Ada**"
wait "Loading panel"
release "panel"
wait "Panel for **Ada**, draft of 27 characters"
wire-excludes "draft-only-the-server-reads"
```
