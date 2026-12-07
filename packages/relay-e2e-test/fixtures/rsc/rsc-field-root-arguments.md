# Root and local arguments of an RSC field's root fragment

The root fragment of `profileCard` declares a provided variable (`locale`, a
root argument) and a local argument with a default (`size`). The server
component reads the provided variable's value from the request that delivered
the field, and each local argument as the query binds it: an omitted
argument takes the field's default (64), an explicit null the root
fragment's default (32), and a literal its value.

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
export function greeting(user: User, args: { locale: string }): string {
  return `${args.locale}: hello ${user.name}`;
}

/** @gqlField */
export function picture(user: User, args: { size?: Int | null }): string {
  return `picture ${args.size ?? "unsized"}`;
}

/** @gqlQueryField */
export function user(args: { id: ID }): User {
  return { id: args.id, name: `User ${args.id}` };
}
```

## Locale Provider

```ts title="LocaleProvider.relayprovider.ts"
export default {
  get(): string {
    return "en-US";
  },
};
```

## Profile Card

```tsx title="ProfileCard.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { ProfileCard_user$key } from "./__generated__/ProfileCard_user.graphql";

/**
 * @relayField User.profileCard(size: Int = 64): RelayRscValue
 * @rootFragment ProfileCard_user
 */
const profileCardFragment = graphql`
  fragment ProfileCard_user on User
  @argumentDefinitions(
    locale: { type: "String!", provider: "./LocaleProvider.relayprovider" }
    size: { type: "Int", defaultValue: 32 }
  )
  @server {
    greeting(locale: $locale)
    picture(size: $size)
  }
`;

export function ProfileCard(props: {
  user: ProfileCard_user$key;
  args: Record<string, never>;
}): ReactNode {
  const user = useServerFragment(profileCardFragment, props.user);
  return (
    <p>
      {user.greeting}, {user.picture}
    </p>
  );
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
        omitted: user(id: "1") {
          card: profileCard
        }
        explicitNull: user(id: "2") {
          card: profileCard(size: null)
        }
        literal: user(id: "3") {
          card: profileCard(size: 7)
        }
      }
    `,
    {},
  );
  return (
    <main>
      {data.omitted?.card}
      {data.explicitNull?.card}
      {data.literal?.card}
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
wait "en-US: hello User 1, picture 64"
wait "en-US: hello User 2, picture 32"
wait "en-US: hello User 3, picture 7"
```
