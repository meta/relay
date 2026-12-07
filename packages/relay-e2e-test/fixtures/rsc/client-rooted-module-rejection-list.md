# Client-rooted RSC fields in a list whose module fails while the request is open (error paths keep list indices)

A client fragment selects the RSC field `failingPanel`. Its component's module
is still loading when the first carrier is complete, so the shell (the card
and the panel's fallback) renders while the field's element waits. The module
then fails while the request is still open (its `@defer`red karma is still on
the way): the pending element fails at its error boundary, and the handoff's
next chunk delivers null with a field error at the field's response key, so
later reads of the field (here through `@catch`, which shows the error's path)
see a field error.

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
import { ID, Int } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  constructor(
    /** @gqlField */
    public id: ID,
    /** @gqlField */
    public name: string,
  ) {}
  /** @gqlField */
  friends(): User[] {
    return [new User("5", "Grace"), new User("6", "Linus")];
  }
  /** @gqlField */
  async karma(): Promise<Int> {
    await waitForGate("karma");
    return 42;
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User("4", "Ada");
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
          friends {
            id
            ...Card_user
          }
        }
      }
    `,
    {},
  );
  return (
    <div>
      {(data.viewer?.friends ?? []).map((friend) => (
        <Card key={friend.id} user={friend} />
      ))}
    </div>
  );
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
wait "Card for Grace"
wait "Card for Linus"
release "module"
wait "Panel unavailable"
release "karma"
count "Panel unavailable" 2
```
