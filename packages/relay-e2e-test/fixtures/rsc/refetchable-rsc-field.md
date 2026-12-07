# Refetching a Handed-Off Fragment Re-Renders Its RSC Field

A `@server` query hands a `@refetchable` client fragment to a Client
Component. The fragment selects a `RelayRscValue` field with an argument. The
first rendering arrives in the handoff, with no browser request. Refetching
with a new argument runs the generated refetch query as a client-rooted RSC
operation: one Flight request, after which both consumers of the field show
the new server rendering together. (CometJS only: the Next.js mode does not
allow client-rooted operations, so there the refetch query over an RSC field
does not compile.)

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

`@refetchable` needs `Node` and `Query.node`.

```ts title="server.ts"
import { ID } from "grats";

/** @gqlInterface */
interface Node {
  /** @gqlField */
  id: ID;
}

/** @gqlType */
class User implements Node {
  __typename = "User" as const;
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}

/** @gqlQueryField */
export function node(args: { id: ID }): Node | null {
  return args.id === "4" ? new User() : null;
}
```

## Avatar Panel

```tsx title="AvatarPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { AvatarPanel_user$key } from "./__generated__/AvatarPanel_user.graphql";

/**
 * @relayField User.avatarPanel(size: Int!): RelayRscValue
 * @rootFragment AvatarPanel_user
 */
const avatarPanelFragment = graphql`
  fragment AvatarPanel_user on User @server {
    name
  }
`;

export function AvatarPanel(props: {
  user: AvatarPanel_user$key;
  args: { size: number };
}): ReactNode {
  const user = useServerFragment(avatarPanelFragment, props.user);
  return (
    <span>
      {user.name} at {props.args.size}x
    </span>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import AvatarPicker from "./AvatarPicker";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...AvatarPicker_user @alias(as: "picker") @arguments(size: 1)
        }
      }
    `,
    {},
  );
  return <main>{data.viewer == null ? null : <AvatarPicker user={data.viewer.picker} />}</main>;
}
```

## Avatar Picker

```tsx title="AvatarPicker.tsx"
"use client";

import { useTransition } from "react";
import { useRefetchableFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { AvatarPicker_user$key } from "./__generated__/AvatarPicker_user.graphql";
import type { AvatarPickerRefetchQuery } from "./__generated__/AvatarPickerRefetchQuery.graphql";

export default function AvatarPicker(props: { user: AvatarPicker_user$key }) {
  const [user, refetch] = useRefetchableFragment<
    AvatarPickerRefetchQuery,
    AvatarPicker_user$key
  >(
    graphql`
      fragment AvatarPicker_user on User
      @refetchable(queryName: "AvatarPickerRefetchQuery")
      @argumentDefinitions(size: { type: "Int!" }) {
        name
        avatar: avatarPanel(size: $size)
      }
    `,
    props.user,
  );
  const [isPending, startTransition] = useTransition();
  return (
    <section>
      <p>Primary: {user.avatar}</p>
      <p>Peer: {user.avatar}</p>
      <button
        onClick={() =>
          startTransition(() => {
            refetch({ size: 2 });
          })
        }
      >
        {isPending ? "Enlarging..." : "Enlarge"}
      </button>
    </section>
  );
}
```

## Steps

```steps
wait "Ada at 1x"
count "Ada at 1x" 2
click button "Enlarge"
wait "Ada at 2x"
count "Ada at 2x" 2
absent "Ada at 1x"
```
