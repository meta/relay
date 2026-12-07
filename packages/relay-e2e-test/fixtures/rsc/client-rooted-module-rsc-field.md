# A client-rooted query whose `@module` fragment selects an RSC field and a server value

A client-rooted query selects `@match`/`@module` data with module providers.
The `MarkdownRenderer` branch's fragment selects an RSC field and a server
value. The client loads the fragment's `$handoffNormalization`, so it
normalizes their values from the response, not the root fragments the server
reads.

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
import { ID } from "grats";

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

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
  /** @gqlField */
  nameRenderer: NameRenderer;
};

/** @gqlQueryField */
export function viewer(): User {
  return {
    id: "4",
    name: "Ada",
    nameRenderer: { __typename: "MarkdownRenderer", markdown: "**Hello**", draftNote: "client-rooted-server-secret" },
  };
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
        wordCount
      }
    `,
    props.name,
  );
  return (
    <div>
      Markdown: {data.markdown} ({data.wordCount} words){data.panel}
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

## Markdown Panel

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
  args: Record<never, never>;
}): ReactNode {
  const renderer = useServerFragment(markdownPanelFragment, props.renderer);
  return <aside>Module panel for {renderer.markdown}, {renderer.draftNote?.length} chars</aside>;
}
```

## Profile Panel

```tsx title="ProfilePanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { ProfilePanel_user$key } from "./__generated__/ProfilePanel_user.graphql";

/**
 * @relayField User.profilePanel: RelayRscValue
 * @rootFragment ProfilePanel_user
 */
const profilePanelFragment = graphql`
  fragment ProfilePanel_user on User @server {
    name
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  return <p>Panel for {user.name}</p>;
}
```

## Page

```tsx title="Page.tsx"
import ClientProfile from "./ClientProfile";

export default function Page() {
  return (
    <main>
      <ClientProfile />
    </main>
  );
}
```

## Client Profile

```tsx title="ClientProfile.tsx"
"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useLazyLoadQuery } from "react-relay";
import MatchContainerModule from "react-relay/relay-hooks/MatchContainer";
import { graphql } from "relay-runtime";
import type { ClientProfileQuery } from "./__generated__/ClientProfileQuery.graphql";

const MatchContainer = MatchContainerModule as unknown as React.ComponentType<any>;

const lazies = new Map<unknown, unknown>();
function loader(provider: unknown) {
  if (!lazies.has(provider)) {
    lazies.set(provider, React.lazy(provider as any));
  }
  return lazies.get(provider) as any;
}

function Profile() {
  const data = useLazyLoadQuery<ClientProfileQuery>(
    graphql`
      query ClientProfileQuery {
        viewer {
          name
          panel: profilePanel
          nameRenderer {
            ...MarkdownRendererView_name @module(name: "./MarkdownRendererView")
            ...PlainTextRendererView_name @module(name: "./PlainTextRendererView")
          }
        }
      }
    `,
    {},
  );
  return (
    <section>
      <h1>{data.viewer?.name}</h1>
      {data.viewer?.panel}
      <Suspense fallback={<p>Loading renderer...</p>}>
        <MatchContainer match={data.viewer?.nameRenderer as any} loader={loader} />
      </Suspense>
    </section>
  );
}

export default function ClientProfile() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? (
    <Suspense fallback={<p>Loading profile...</p>}>
      <Profile />
    </Suspense>
  ) : null;
}
```

## Steps

```steps
wait "Panel for Ada"
wait "Markdown: **Hello** (4 words)"
wait "Module panel for **Hello**, 27 chars"
requests "POST /graphql" 1
wire-excludes "client-rooted-server-secret"
```
