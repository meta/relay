# An RSC field whose module fails after its reader unmounted

A client fragment selects the RSC field `failingPanel`, whose component's
module is still loading, so the handoff's payload waits for it while the page
shows the card's fallback. (The card mounts after hydration, so the server's
HTML holds no boundary still waiting for it.) The page navigates to a variant
without the card
before the module fails: the failure writes null with a field error into the
first request's Store and nothing else happens. The unmounted card does not
come back, and nothing throws unhandled.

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
import { ID, Int } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  async karma(): Promise<Int> {
    await waitForGate("karma");
    return 42;
  }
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
        ...CardKarma_user @defer(label: "karma")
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

## Card Karma

```tsx title="CardKarma.tsx"
"use client";

import { graphql } from "relay-runtime";

export const cardKarmaFragment = graphql`
  fragment CardKarma_user on User {
    karma
  }
`;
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

## After Mount

```tsx title="AfterMount.tsx"
"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";

export default function AfterMount(props: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const fallback = <p>Loading card...</p>;
  return <Suspense fallback={fallback}>{mounted ? props.children : fallback}</Suspense>;
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import AfterMount from "./AfterMount";
import Card from "./Card";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page(props: { searchParams: { hide?: string } }) {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery($show: Boolean!) @server {
        viewer {
          name
          ...Card_user @alias(as: "card") @include(if: $show)
        }
      }
    `,
    { show: props.searchParams.hide !== "1" },
  );
  const viewer = data.viewer;
  if (viewer == null) {
    return null;
  }
  return (
    <main>
      {viewer.card != null ? (
        <AfterMount>
          <Card user={viewer.card} />
        </AfterMount>
      ) : (
        <p>No card for {viewer.name}</p>
      )}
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
wait "Loading card..."
navigate "?hide=1"
wait "No card for Ada"
release "module"
release "karma"
wait "No card for Ada"
```
