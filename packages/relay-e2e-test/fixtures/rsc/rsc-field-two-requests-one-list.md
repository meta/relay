# An RSC field read at the same site in two requests' results

Two `serverQuery` calls (two requests: their variables differ) both read user
1's `profileCard`. An element's key names the value's record, field and read
site, not its request, so the two elements have the same key. Rendered as
siblings in one list, React warns about the duplicate key. An author who
renders two requests' results in one list keys their own wrapper elements, as
the second list does: no warning.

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
export function echo(args: { text?: string | null }): string {
  return args.text ?? "";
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
import { Fragment } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

const query = graphql`
  query PageQuery($tag: String) @server {
    tag: echo(text: $tag)
    user(id: "1") {
      card: profileCard(size: 7)
    }
  }
`;

export default async function Page() {
  const [a, b] = await Promise.all([
    serverQuery<PageQuery>(query, { tag: "a" }),
    serverQuery<PageQuery>(query, { tag: "b" }),
  ]);
  return (
    <main>
      <p>Tags: {a.tag}, {b.tag}</p>
      <ul>{[a.user?.card, b.user?.card]}</ul>
      <ul>
        {[
          <Fragment key="a">{a.user?.card}</Fragment>,
          <Fragment key="b">{b.user?.card}</Fragment>,
        ]}
      </ul>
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
wait "Tags: a, b"
count "en-US: hello User 1, picture 7" 4
```
