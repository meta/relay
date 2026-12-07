# RSC field values in a mounted-hidden and an unmounted client root

A client fragment selects the RSC field `cardBadge`. Garbage collection keeps
the record holding the field's value while its reader is hidden by an Activity,
and after the reader unmounts, because the page still holds the handoff; a
remount reads it with no request. The fixture sets the browser Store's release
buffer to 0 so that a released root is collected at once.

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
  /** @gqlField */
  email: string;
};

/** @gqlQueryField */
export function viewer(): User {
  return { id: "4", name: "Ada", email: "ada-private@example.com" };
}
```

## Card Badge

```tsx title="CardBadge.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { CardBadge_user$key } from "./__generated__/CardBadge_user.graphql";

/**
 * @relayField User.cardBadge(label: String!): RelayRscValue
 * @rootFragment CardBadge_user
 */
const badgeFragment = graphql`
  fragment CardBadge_user on User @server {
    email
  }
`;

export function CardBadge(props: {
  user: CardBadge_user$key;
  args: { label: string };
}): ReactNode {
  const user = useServerFragment(badgeFragment, props.user);
  return (
    <em>
      {props.args.label}: {user.email?.length}
    </em>
  );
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
        name
        badge: cardBadge(label: "Badge")
      }
    `,
    props.user,
  );
  return (
    <aside>
      {user.name}: {user.badge}
    </aside>
  );
}
```

## Toggle

```tsx title="Toggle.tsx"
"use client";

import * as React from "react";
import { useState } from "react";
import { useRelayEnvironment } from "react-relay";
import Card from "./Card";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

// React exports `Activity` as `unstable_Activity`, which its types omit.
const Activity = (
  React as unknown as {
    unstable_Activity: React.ComponentType<{ mode: string; children: React.ReactNode }>;
  }
).unstable_Activity;

export default function Toggle(props: { user: Card_user$key }) {
  const environment = useRelayEnvironment();
  const store = environment.getStore() as any;
  store._gcReleaseBufferSize = 0;
  const [mode, setMode] = useState<"visible" | "hidden" | "unmounted">(
    "visible",
  );
  const [status, setStatus] = useState("not collected yet");
  const collect = () => {
    store.__gc();
    const source = store.getSource();
    const present = source
      .getRecordIDs()
      .some((id: string) =>
        Object.keys(source.get(id) ?? {}).some(
          key => key.startsWith("rsc$") && source.get(id)[key] != null,
        ),
      );
    setStatus(
      `rsc value ${present ? "present" : "absent"} in ${source.size()} records`,
    );
  };
  return (
    <div>
      <button onClick={() => setMode("hidden")}>hide</button>
      <button onClick={() => setMode("visible")}>show</button>
      <button onClick={() => setMode("unmounted")}>unmount</button>
      <button onClick={collect}>gc</button>
      <p>{status}</p>
      {mode === "unmounted" ? null : (
        <Activity mode={mode}>
          <Card user={props.user} />
        </Activity>
      )}
    </div>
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
wait "Badge: 23"
click button "hide"
click button "gc"
wait "rsc value present"
click button "show"
wait "Badge: 23"
click button "unmount"
click button "gc"
wait "rsc value present"
click button "show"
wait "Badge: 23"
requests "POST /graphql" 0
```
