# A Handoff Root Keeps Newer Data Through Garbage Collection

A `@server` query hands off a client fragment that reads a user's name and
picture. The page holds the handoff, so its root's records stay through
garbage collection after its reader unmounts, and a reader that renders again
reads them with no request and no replay:

- a newer link to another picture record stays, and so does that record;
- a newer name stays, whether or not another query still keeps it.

The fixture sets the browser Store's release buffer to 0 so that a released
record is collected at once.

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
type Picture = {
  /** @gqlField */
  uri: string;
};

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
  /** @gqlField */
  picture: Picture;
};

/** @gqlQueryField */
export function viewer(): User {
  return { id: "4", name: "Ada", picture: { uri: "old.jpg" } };
}
```

## Card

```tsx title="Card.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

export default function Card(props: { user: Card_user$key; pass: number }) {
  const user = useFragment(
    graphql`
      fragment Card_user on User {
        name
        picture {
          uri
        }
      }
    `,
    props.user,
  );
  return (
    <p>
      Card {props.pass}: {user.name} with {user.picture?.uri}
    </p>
  );
}
```

## Controls

`keep` retains another query that selects the user's name and writes a newer
one; `release` disposes that retain.

```tsx title="Controls.tsx"
"use client";

import { useRef, useState } from "react";
import { useRelayEnvironment } from "react-relay";
import { createOperationDescriptor, getRequest, graphql } from "relay-runtime";
import Card from "./Card";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

const KeepQuery = graphql`
  query ControlsKeepQuery {
    viewer {
      name
    }
  }
`;

export default function Controls(props: { user: Card_user$key }) {
  const environment = useRelayEnvironment();
  const store = environment.getStore() as any;
  store._gcReleaseBufferSize = 0;
  const [shown, setShown] = useState(true);
  const [pass, setPass] = useState(0);
  const kept = useRef<{ dispose: () => void } | null>(null);
  const relink = () => {
    environment.commitUpdate((proxies) => {
      const picture = proxies.create("picture:newer", "Picture");
      picture.setValue("newer.jpg", "uri");
      proxies.get("4")?.setLinkedRecord(picture, "picture");
    });
  };
  const keep = () => {
    const operation = createOperationDescriptor(getRequest(KeepQuery), {});
    kept.current = environment.retain(operation);
    environment.commitPayload(operation, {
      viewer: { __typename: "User", id: "4", name: "Ada L." },
    });
  };
  const release = () => {
    kept.current?.dispose();
    kept.current = null;
  };
  return (
    <div>
      <button onClick={relink}>relink</button>
      <button onClick={keep}>keep</button>
      <button onClick={release}>release</button>
      <button onClick={() => setShown(false)}>unmount</button>
      <button onClick={() => store.__gc()}>gc</button>
      <button
        onClick={() => {
          setShown(true);
          setPass((value) => value + 1);
        }}
      >
        show
      </button>
      {shown ? <Card user={props.user} pass={pass} /> : null}
    </div>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Controls from "./Controls";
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
  return (
    <main>
      {data.viewer != null ? <Controls user={data.viewer.card} /> : null}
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
wait "Card 0: Ada with old.jpg"
click button "relink"
wait "Card 0: Ada with newer.jpg"
click button "gc"
click button "show"
wait "Card 1: Ada with newer.jpg"
click button "keep"
wait "Card 1: Ada L. with newer.jpg"
click button "unmount"
click button "gc"
click button "show"
wait "Card 2: Ada L. with newer.jpg"
click button "release"
click button "unmount"
click button "gc"
click button "show"
wait "Card 3: Ada L. with newer.jpg"
```
