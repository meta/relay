# Client-Rooted Refresh Keeps a Visible RSC Field

A visible card shows an RSC field from one client-rooted query. A second
client-rooted query, in its own Suspense boundary, updates the record the
field's root fragment reads in its first payload and delivers the field's new
value in a deferred payload. While that payload is pending, the card keeps its
previous rendering instead of falling back; the new value replaces it when it
arrives.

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

At revision 5, `slowRevision` waits for the `bundle` gate.

```ts title="server.ts"
import { ID, Int } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  constructor(
    /** @gqlField */
    public clientQueryRevision: Int,
  ) {}

  /** @gqlField */
  async slowRevision(): Promise<Int> {
    if (this.clientQueryRevision >= 5) {
      await waitForGate("bundle");
    }
    return this.clientQueryRevision;
  }
}

/** @gqlQueryField */
export function viewer(revision: Int): User {
  return new User(revision);
}
```

## Profile Panel

```tsx title="ProfilePanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { ProfilePanel_user$key } from "./__generated__/ProfilePanel_user.graphql";

/**
 * @relayField User.profilePanel(greeting: String!): RelayRscValue
 * @rootFragment ProfilePanel_user
 */
const profilePanelFragment = graphql`
  fragment ProfilePanel_user on User @server {
    clientQueryRevision
    slowRevision
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: { greeting: string };
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  return (
    <p>
      {props.args.greeting}, revision {user.slowRevision}
    </p>
  );
}
```

## Page

```tsx title="Page.tsx"
import Card from "./Card";
import RefreshButton from "./RefreshButton";

export default function Page() {
  return (
    <main>
      <Card />
      <RefreshButton />
    </main>
  );
}
```

## Card

```tsx title="Card.tsx"
"use client";

import { Suspense } from "react";
import { useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { CardQuery } from "./__generated__/CardQuery.graphql";

function CardContent() {
  const data = useLazyLoadQuery<CardQuery>(
    graphql`
      query CardQuery {
        viewer(revision: 4) {
          panel: profilePanel(greeting: "Card")
        }
      }
    `,
    {},
  );
  return <section>{data.viewer?.panel}</section>;
}

export default function Card() {
  return (
    <Suspense fallback={<p>Loading card...</p>}>
      <CardContent />
    </Suspense>
  );
}
```

## Refresh Button

```tsx title="RefreshButton.tsx"
"use client";

import { Suspense, useState } from "react";
import { useFragment, useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { RefreshButtonQuery } from "./__generated__/RefreshButtonQuery.graphql";
import type { RefreshButton_bundle$key } from "./__generated__/RefreshButton_bundle.graphql";

function Bundle(props: { viewer: RefreshButton_bundle$key }) {
  const data = useFragment(
    graphql`
      fragment RefreshButton_bundle on User {
        panel: profilePanel(greeting: "Card")
      }
    `,
    props.viewer,
  );
  return <aside>Bundle: {data.panel}</aside>;
}

function Refresher() {
  const data = useLazyLoadQuery<RefreshButtonQuery>(
    graphql`
      query RefreshButtonQuery {
        viewer(revision: 5) {
          clientQueryRevision
          ...RefreshButton_bundle @defer(label: "bundle")
        }
      }
    `,
    {},
  );
  return (
    <div>
      <p>Client revision {data.viewer?.clientQueryRevision}</p>
      {data.viewer != null ? (
        <Suspense fallback={<p>Loading bundle...</p>}>
          <Bundle viewer={data.viewer} />
        </Suspense>
      ) : null}
    </div>
  );
}

export default function RefreshButton() {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <button onClick={() => setShown(true)}>Refresh</button>
      {shown ? (
        <Suspense fallback={<p>Loading refresh...</p>}>
          <Refresher />
        </Suspense>
      ) : null}
    </div>
  );
}
```

## Steps

```steps
wait "Card, revision 4"
click button "Refresh"
wait "Client revision 5"
absent "Loading card..."
count "Card, revision 4" 2
release "bundle"
wait "Card, revision 5"
absent "Loading card..."
count "Card, revision 5" 2
```
