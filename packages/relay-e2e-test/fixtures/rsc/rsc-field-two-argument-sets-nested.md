# one RSC field selected twice, its root fragment passing its argument to an RSC field it selects

`profileCard` is selected twice on one user, with different sizes. Its root
fragment selects the RSC field `cardPicture(size: $size)`, whose root
fragment reads `picture(size: $size)`, and hands off a client fragment. Each
selection reads its own instance of the root fragment, which reads its own
copy of `cardPicture`'s root fragment, so each card renders its own picture.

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

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
};

/** @gqlField */
export function picture(user: User, args: { size?: Int | null }): string {
  return `picture ${args.size ?? "unsized"}`;
}

/** @gqlQueryField */
export function viewer(): User {
  return { id: "4", name: "Ada" };
}
```

## Name

```tsx title="Name.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { Name_user$key } from "./__generated__/Name_user.graphql";

export default function Name(props: { user: Name_user$key }) {
  const user = useFragment(
    graphql`
      fragment Name_user on User {
        name
      }
    `,
    props.user,
  );
  return <b>{user.name}</b>;
}
```

## Profile Card

```tsx title="ProfileCard.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import Name from "./Name";
import type { ProfileCard_user$key } from "./__generated__/ProfileCard_user.graphql";

/**
 * @relayField User.profileCard(size: Int): RelayRscValue
 * @rootFragment ProfileCard_user
 */
const profileCardFragment = graphql`
  fragment ProfileCard_user on User
  @argumentDefinitions(size: { type: "Int" })
  @server {
    cardPicture(size: $size)
    ...Name_user @alias(as: "name")
  }
`;

export function ProfileCard(props: {
  user: ProfileCard_user$key;
  args: Record<string, never>;
}): ReactNode {
  const user = useServerFragment(profileCardFragment, props.user);
  return (
    <p>
      <Name user={user.name} /> {user.cardPicture}
    </p>
  );
}
```

## Card Picture

```tsx title="CardPicture.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { CardPicture_user$key } from "./__generated__/CardPicture_user.graphql";

/**
 * @relayField User.cardPicture(size: Int): RelayRscValue
 * @rootFragment CardPicture_user
 */
const cardPictureFragment = graphql`
  fragment CardPicture_user on User
  @argumentDefinitions(size: { type: "Int" })
  @server {
    picture(size: $size)
  }
`;

export function CardPicture(props: {
  user: CardPicture_user$key;
  args: Record<string, never>;
}): ReactNode {
  const user = useServerFragment(cardPictureFragment, props.user);
  return <span>{user.picture}</span>;
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          small: profileCard(size: 32)
          large: profileCard(size: 128)
        }
      }
    `,
    {},
  );
  return (
    <main>
      {data.viewer?.small}
      {data.viewer?.large}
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
wait "picture 32"
wait "picture 128"
wait "Ada"
```
