# An RSC field beside a streamed list inside a `@module` fragment of a handed-off client fragment

As in `rsc-field-under-module`, but the `MarkdownRenderer` branch's fragment
also streams a list: the module's own `@stream`, whose label the server learns
only once the module's normalization loads. The browser shows every streamed
item and the panel; the server-only field never reaches the browser.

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
import type { Int } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FIELD */
export function stream(args: {
  label?: string | null;
  initialCount: Int;
  if?: boolean | null;
}) {}

/** @gqlType */
class Note {
  constructor(private value: string) {}

  /**
   * Streamed: each item waits for the gate, so it arrives after the module's
   * normalization has loaded. Arriving earlier renders the same, but stock
   * Relay then logs a dev warning ("RelayPublishQueue.run ... noop") on
   * graphql 16.
   * @gqlField
   */
  async text(): Promise<string> {
    await waitForGate("notes");
    return this.value;
  }
}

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
  /** @gqlField */
  notes: Note[];
};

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
      draftNote: "draft-only-the-server-reads",
      notes: [new Note("first"), new Note("second")],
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
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function MarkdownRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment MarkdownRendererView_name on MarkdownRenderer {
        markdown
        panel: markdownPanel
        notes @stream(initialCount: 0, label: "MarkdownRendererView_notes") {
          text
        }
      }
    `,
    props.name,
  );
  return (
    <div>
      Markdown: {data.markdown}
      {data.panel}
      <ul>
        {(data.notes ?? []).map((note: any) => (
          <li key={note.text}>Note: {note.text}</li>
        ))}
      </ul>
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
wait "Panel for **Ada**, draft of 27 characters"
release "notes"
wait "Note: second"
wire-excludes "draft-only-the-server-reads"
```
