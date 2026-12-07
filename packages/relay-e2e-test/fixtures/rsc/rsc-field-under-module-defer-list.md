# RSC fields and server values under `@module`, in a deferred list of a handed-off client fragment

A `@server` query defers the spread of a Client Component's fragment that
selects a list of `@match` items with module providers. Two of the three items
are `MarkdownRenderer`s, whose fragment selects an RSC field and a server
value; the browser renders every item with its own values.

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
  /** @gqlField */
  draftNote: string;
};

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class Viewer {
  /** @gqlField */
  async renderers(): Promise<NameRenderer[]> {
    await waitForGate("card");
    return [
      { __typename: "MarkdownRenderer", markdown: "**Ada**", draftNote: "draft-only-the-server-reads" },
      { __typename: "PlainTextRenderer", plaintext: "Grace" },
      { __typename: "MarkdownRenderer", markdown: "_Alan_", draftNote: "second-secret-draft" },
    ];
  }
}

/** @gqlQueryField */
export function viewer(): Viewer {
  return new Viewer();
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

## Word Count

A server value on the same branch.

```ts title="WordCount.ts"
import { graphql, readFragment } from "relay-runtime";
import type { WordCount_renderer$key } from "./__generated__/WordCount_renderer.graphql";

/**
 * @relayField MarkdownRenderer.wordCount: Int
 * @rootFragment WordCount_renderer
 */
export function wordCount(key: WordCount_renderer$key): number {
  const renderer = readFragment(
    graphql`
      fragment WordCount_renderer on MarkdownRenderer @server {
        draftNote
      }
    `,
    key,
  );
  return (renderer.draftNote ?? "").split("-").length;
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import RendererCard from "./RendererCard";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...RendererCard_viewer @alias(as: "card") @defer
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
      <Suspense fallback="Loading card">
        <RendererCard viewer={viewer.card} />
      </Suspense>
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
        renderers {
          ...PlainTextRendererView_name @module(name: "./PlainTextRendererView")
          ...MarkdownRendererView_name @module(name: "./MarkdownRendererView")
        }
      }
    `,
    props.viewer,
  );
  return (
    <section>
      {(viewer.renderers ?? []).map((renderer, index) => (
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
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function MarkdownRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment MarkdownRendererView_name on MarkdownRenderer {
        markdown
        panel: markdownPanel
        words: wordCount
      }
    `,
    props.name,
  );
  return (
    <div>
      Markdown: {data.markdown} ({data.words} words)
      {data.panel}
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
wait "Loading card"
release "card"
wait "Markdown: **Ada** (5 words)"
wait "Panel for **Ada**, draft of 27 characters"
wait "Plain: Grace"
wait "Markdown: _Alan_ (3 words)"
wait "Panel for _Alan_, draft of 19 characters"
wire-excludes "draft-only-the-server-reads"
wire-excludes "second-secret-draft"
```
