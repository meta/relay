# A cached page whose handoff the Store still resolves stays on the client

A server query hands off a client fragment of a user. On another page, a local
update renames the user. Back on the first page, the host renders its cached
Flight response again: the Store still resolves the handoff root, so its
reader renders the newer name from the Store, with no request to the server.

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
class Image {
  /** @gqlField */
  uri: string = "1.jpg";
}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "1";
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  picture(): Image {
    return new Image();
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Card from "./Card";
import Editor from "./Editor";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page(props: {
  searchParams: { page?: string };
}) {
  if (props.searchParams.page === "editor") {
    return (
      <main>
        <Editor />
      </main>
    );
  }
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
  const viewer = data.viewer;
  if (viewer == null) {
    return <p>No viewer</p>;
  }
  return (
    <main>
      <Card user={viewer.card} />
    </main>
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
      fragment Card_user on User @throwOnFieldError {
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
      Card: {user.name}, {user.picture?.uri}
    </p>
  );
}
```

## Editor

```tsx title="Editor.tsx"
"use client";

import { useState } from "react";
import { useRelayEnvironment } from "react-relay";
import { commitLocalUpdate } from "relay-runtime";

export default function Editor() {
  const environment = useRelayEnvironment();
  const [renamed, setRenamed] = useState(false);
  return (
    <button
      onClick={() => {
        commitLocalUpdate(environment, (store) => {
          store.get("1")?.setValue("Augusta", "name");
        });
        setRenamed(true);
      }}
    >
      {renamed ? "Renamed" : "Rename"}
    </button>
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
wait "Card: Ada, 1.jpg"
navigate "?page=editor"
click button "Rename"
wait "Renamed"
back
wait "Card: Augusta, 1.jpg"
requests "GET /page" 1
requests "POST /graphql" 0
```
