# A server value that settles after its reader unmounted

A Client Component's fragment selects the server value `label`, whose resolver
waits on a gate. The card is shown, suspends on the value, and is hidden again
before the value is written: the value is still written into the request's
Store and handed off, and nothing else happens. The hidden card does not come
back, and nothing throws.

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

import { Suspense, useState } from "react";
import Card from "./Card";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

export default function Toggle(props: { user: Card_user$key }) {
  const [shown, setShown] = useState(false);
  return shown ? (
    <section>
      <button onClick={() => setShown(false)}>Hide card</button>
      <Suspense fallback={<p>Loading card...</p>}>
        <Card user={props.user} />
      </Suspense>
    </section>
  ) : (
    <button onClick={() => setShown(true)}>Show card</button>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Toggle from "./Toggle";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...Card_user @alias(as: "card")
        }
      }
    `,
    {},
  );
  return <main>{data.viewer != null ? <Toggle user={data.viewer.card} /> : null}</main>;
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
click "Hide card"
wait "Show card"
release "label"
wait "Show card"
```
