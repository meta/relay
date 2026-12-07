# A cached page whose handoff of a record without an id the Store can no longer resolve is refreshed

The user has no `id`: its record is keyed by its path from the root
(`client:root:viewer`), on the server and in the browser alike. A server query
hands off two client fragments of it, `Card_user` (`@throwOnFieldError`) and
`Avatar_user`, which both read the user's picture. On another page, a local
update links the user's picture to a new record that has no `uri`. Back on the
first page, the host renders its cached Flight response again: the handoff
roots, which nothing retains anymore, cannot be read from the Store without the
picture's `uri`, so the cached response is no longer valid. Relay sees it,
suspends the readers and asks the host to render the page again from the server
(`useRefresh`), as `router.refresh()` does; that rendering replaces the
readers. One refresh answers both roots, no reader renders, or throws for, the
missing `uri`, and the newer data is never overwritten by the cached payloads:
the server's second rendering has a new picture, `2.jpg`, and after the local
change the readers render only that one, never the cached `1.jpg`.
Nothing is logged to the browser console on the way: the snapshot has no `##
Console` section.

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
/** @gqlType */
class Image {
  /** @gqlField */
  uri: string = "1.jpg";
}

/** @gqlType */
class User {
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  picture(): Image {
    const image = new Image();
    // The page's first rendering has 1.jpg, its next one 2.jpg.
    image.uri = requests % 2 === 1 ? "1.jpg" : "2.jpg";
    return image;
  }
}

let requests = 0;

/** @gqlQueryField */
export function viewer(): User {
  requests++;
  return new User();
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Avatar from "./Avatar";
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
          ...Avatar_user @alias(as: "avatar")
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
      <Avatar user={viewer.avatar} />
    </main>
  );
}
```

## Card

Records each rendering's picture, so the snapshot shows that no rendering read
the missing `uri` or the cached one.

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
  if (typeof document !== "undefined") {
    const renders = ((document as any).__cardRenders ??= []);
    renders.push(user.picture?.uri ?? "(missing)");
  }
  return (
    <p>
      Card: {user.name}, {user.picture?.uri}
    </p>
  );
}
```

## Avatar

Records each rendering's picture, as Card does.

```tsx title="Avatar.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { Avatar_user$key } from "./__generated__/Avatar_user.graphql";

export default function Avatar(props: { user: Avatar_user$key }) {
  const user = useFragment(
    graphql`
      fragment Avatar_user on User {
        picture {
          uri
        }
      }
    `,
    props.user,
  );
  if (typeof document !== "undefined") {
    const renders = ((document as any).__avatarRenders ??= []);
    renders.push(user.picture?.uri ?? "none");
  }
  return <p>Avatar: {user.picture?.uri ?? "none"}</p>;
}
```

## Editor

Links the user's picture to a new record without its `uri`, as a mutation
whose response selects only the new picture's id would, and starts the
readers' records over.

```tsx title="Editor.tsx"
"use client";

import { useState } from "react";
import { useRelayEnvironment } from "react-relay";
import { commitLocalUpdate } from "relay-runtime";

export default function Editor() {
  const environment = useRelayEnvironment();
  const [changed, setChanged] = useState(false);
  return (
    <button
      onClick={() => {
        commitLocalUpdate(environment, (store) => {
          const picture = store.create("client:picture:new", "Image");
          store.get("client:root:viewer")?.setLinkedRecord(picture, "picture");
        });
        (document as any).__cardRenders = [];
        (document as any).__avatarRenders = [];
        setChanged(true);
      }}
    >
      {changed ? "Picture changed" : "Change picture"}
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
wait "Avatar: 1.jpg"
navigate "?page=editor"
click button "Change picture"
wait "Picture changed"
back
wait "Card: Ada, 2.jpg"
wait "Avatar: 2.jpg"
requests "GET /page" 2
requests "POST /graphql" 0
eval "JSON.stringify([[...new Set(document.__cardRenders)], [...new Set(document.__avatarRenders)]])"
```
