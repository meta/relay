# A Held RSC Field's Root With a Deferred Fragment graphql-js Left Out

A client fragment selects the RSC field `heldPanel` and defers a fragment
that reads the user's `name`. The query also selects `name` outside the
client fragment, so graphql-js leaves the deferred fragment out of its
responses. The panel's component module is still loading when the response
ends, so the root's first payload waits for it. The handoff reads the
deferred fragment's data from the server's Store once the request ends, and
the page shows both the panel and the deferred name. The client's executor
holds a `@defer` payload that arrives before its placeholder, so the page
does not show the order in which the handoff sends the two payloads.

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

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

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

## Held Panel

The module resolves only once the `module` gate opens.

```tsx title="HeldPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment, waitForGate } from "../RelayRscHost";
import type { HeldPanel_user$key } from "./__generated__/HeldPanel_user.graphql";

/**
 * @relayField User.heldPanel: RelayRscValue
 * @rootFragment HeldPanel_user
 */
const panelFragment = graphql`
  fragment HeldPanel_user on User @server {
    name
  }
`;

declare const module: { exports: unknown };

export function HeldPanel(props: { user: HeldPanel_user$key }): ReactNode {
  const user = useServerFragment(panelFragment, props.user);
  return <p>Panel for {user.name}</p>;
}

module.exports = waitForGate("module").then(() => ({ HeldPanel }));
```

## Card

```tsx title="Card.tsx"
"use client";

import { Suspense } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import DeferredName from "./DeferredName";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

export default function Card(props: { user: Card_user$key }) {
  const user = useFragment(
    graphql`
      fragment Card_user on User {
        panel: heldPanel
        ...DeferredName_user @defer(label: "DeferredName")
      }
    `,
    props.user,
  );
  return (
    <section>
      <Suspense fallback={<p>Loading panel</p>}>{user.panel}</Suspense>
      <Suspense fallback={<p>Loading deferred name</p>}>
        <DeferredName user={user} />
      </Suspense>
    </section>
  );
}
```

## Deferred Name

```tsx title="DeferredName.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { DeferredName_user$key } from "./__generated__/DeferredName_user.graphql";

export default function DeferredName(props: { user: DeferredName_user$key }) {
  const user = useFragment(
    graphql`
      fragment DeferredName_user on User {
        name
      }
    `,
    props.user,
  );
  return <p>Deferred name: {user.name}</p>;
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Card from "./Card";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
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
  );
  return (
    <main>
      <Suspense fallback={<p>Loading card</p>}>
        {data.viewer != null ? <Card user={data.viewer.card} /> : null}
      </Suspense>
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
wait "Loading card"
release "module"
wait "Panel for Ada"
wait "Deferred name: Ada"
```
