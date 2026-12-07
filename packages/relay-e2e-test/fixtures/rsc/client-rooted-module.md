# A client-rooted RSC query with @match/@module (module providers)

The provider returns `true` in the browser and `false` on a server. The
browser sends its value; the server must execute and normalize with it, not
re-run the provider.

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
type MarkdownRenderer = {
  __typename: "MarkdownRenderer";
  /** @gqlField */
  markdown: string;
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
    nameRenderer: { __typename: "MarkdownRenderer", markdown: "**Hello**" },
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
      }
    `,
    props.name,
  );
  return <div>Markdown: {data.markdown}</div>;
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
import MatchContainer from "react-relay/relay-hooks/MatchContainer";
import { graphql } from "relay-runtime";
import type { ClientProfileQuery } from "./__generated__/ClientProfileQuery.graphql";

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
wait "Markdown: **Hello**"
requests "POST /graphql" 1
```
