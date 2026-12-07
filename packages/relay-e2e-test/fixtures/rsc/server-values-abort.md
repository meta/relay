# A server value whose request is aborted before it settles

A Client Component's fragment selects the server value `label`, whose resolver
waits on a gate; the card mounts on a click, so server rendering does not wait
for it. The page's request is aborted through `serverQuery`'s
existing `signal` option while the value is pending: the request fails, and
the card waiting on it fails at its error boundary. Once the resolver settles
(the server logs it), the card still shows its failure.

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
import { ID } from "grats";

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
};

/** @gqlQueryField */
export function viewer(): User {
  return { id: "4", name: "Ada" };
}
```

## Label

```ts title="Label.ts"
import { graphql, readFragment } from "relay-runtime";
import { waitForGate } from "../RelayRscHost";
import type { Label_user$key } from "./__generated__/Label_user.graphql";

/**
 * @relayField User.label: String
 * @rootFragment Label_user
 */
export async function label(key: Label_user$key): Promise<string> {
  const user = readFragment(
    graphql`
      fragment Label_user on User @server {
        name
      }
    `,
    key,
  );
  await waitForGate("label");
  console.log("label settled");
  return `Dr. ${user.name}`;
}
```

## Card

```tsx title="Card.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

export default function Card(props: { user: Card_user$key }) {
  const user = useFragment(
    graphql`
      fragment Card_user on User {
        label
      }
    `,
    props.user,
  );
  return <p>Label: {user.label}</p>;
}
```

## Toggle

```tsx title="Toggle.tsx"
"use client";

import { Component, Suspense, useState, type ReactNode } from "react";
import Card from "./Card";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p>Card failed</p> : this.props.children;
  }
}

export default function Toggle(props: { user: Card_user$key }) {
  const [shown, setShown] = useState(false);
  return shown ? (
    <Boundary>
      <Suspense fallback={<p>Loading card...</p>}>
        <Card user={props.user} />
      </Suspense>
    </Boundary>
  ) : (
    <button onClick={() => setShown(true)}>Show card</button>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery, waitForGate } from "../RelayRscHost";
import Toggle from "./Toggle";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const controller = new AbortController();
  void waitForGate("abort").then(() => controller.abort());
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          name
          ...Card_user @alias(as: "card")
        }
      }
    `,
    {},
    { signal: controller.signal },
  );
  const viewer = data.viewer;
  if (viewer == null) {
    return null;
  }
  return (
    <main>
      <h1>{viewer.name}</h1>
      <Toggle user={viewer.card} />
    </main>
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
click "Show card"
wait "Loading card..."
release "abort"
wait "Card failed"
release "label"
server-log "label settled"
wait "Card failed"
```
