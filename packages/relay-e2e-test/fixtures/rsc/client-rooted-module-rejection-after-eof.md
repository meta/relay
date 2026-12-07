# A client-rooted RSC field whose module fails after the response ended

A client fragment selects the RSC field `failingPanel`. Its component's module
is still loading when the client-rooted query's response ends. When the module
then fails, the element already delivered fails at its error boundary (a
Flight error at its position). The query has ended, so the field's value in
the client's Store does not change: `@catch` still reads it as `ok`, as for any
data a completed query delivered.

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
import { waitForGate } from "../RelayRscHost";

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Failing Panel

The module resolves only once the `module` gate opens, and then fails.

```tsx title="FailingPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment, waitForGate } from "../RelayRscHost";
import type { FailingPanel_user$key } from "./__generated__/FailingPanel_user.graphql";

/**
 * @relayField User.failingPanel: RelayRscValue
 * @rootFragment FailingPanel_user
 */
const panelFragment = graphql`
  fragment FailingPanel_user on User @server {
    name
  }
`;

declare const module: { exports: unknown };

export function FailingPanel(props: { user: FailingPanel_user$key }): ReactNode {
  const user = useServerFragment(panelFragment, props.user);
  return <p>Panel for {user.name}</p>;
}

module.exports = waitForGate("module").then(() => {
  throw new Error("FailingPanel failed to load");
});
```

## Card

```tsx title="Card.tsx"
"use client";

import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import Boundary from "./Boundary";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

export default function Card(props: { user: Card_user$key }) {
  const user = useFragment(
    graphql`
      fragment Card_user on User {
        name
        panel: failingPanel @catch(to: RESULT)
      }
    `,
    props.user,
  );
  const panel = user.panel;
  return (
    <section>
      <h2>Card for {user.name}</h2>
      {panel.ok ? (
        <Boundary>
          <Suspense fallback={<p>Loading panel...</p>}>{panel.value}</Suspense>
        </Boundary>
      ) : (
        <p>Panel unavailable: {JSON.stringify(panel.errors)}</p>
      )}
    </section>
  );
}
```

## Boundary

```tsx title="Boundary.tsx"
"use client";

import { Component, type ReactNode } from "react";

export default class Boundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error != null) {
      return <p role="alert">Panel failed: {this.state.error.message}</p>;
    }
    return this.props.children;
  }
}
```

## Page

```tsx title="Page.tsx"
import ClientRoot from "./ClientRoot";

export default function Page() {
  return (
    <main>
      <ClientRoot />
    </main>
  );
}
```

## Client Root

```tsx title="ClientRoot.tsx"
"use client";

import { Suspense, useEffect, useState } from "react";
import { useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import Card from "./Card";
import type { ClientRootQuery } from "./__generated__/ClientRootQuery.graphql";

function Root() {
  const data = useLazyLoadQuery<ClientRootQuery>(
    graphql`
      query ClientRootQuery {
        viewer {
          ...Card_user
        }
      }
    `,
    {},
  );
  return data.viewer != null ? <Card user={data.viewer} /> : null;
}

export default function ClientRoot() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? (
    <Suspense fallback={<p>Loading card...</p>}>
      <Root />
    </Suspense>
  ) : null;
}
```

## Steps

```steps
wait "Card for Ada"
wait "Loading panel..."
release "module"
wait "Panel failed: FailingPanel failed to load"
absent "Panel unavailable"
```
