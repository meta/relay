# Server values: Resolvers whose root fragment is `@server`

A Relay Resolver whose root fragment is `@server` runs on the server, and only
its value reaches the browser: neither the resolver's module nor its root
fragment's data is sent (see Browser Modules).

- `score` (sync) is selected by the `@server` query itself, whose first result
  waits for it.
- A Client Component's fragment selects `label` (async, gated), `level` (whose
  root fragment defers `karma`, gated), `badge` (an enum) and two that fail:
  `broken` throws, and `wrongBadge` returns a value its enum does not have.
  Each value crosses as a plain scalar once it is written; the card suspends
  until then, and the request completes only after every value is written.
  A failure is a field error at the field, which `@catch` shows.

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
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlEnum */
export type Badge = "GOLD" | "SILVER";

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  points: Int = 21;
  /** @gqlField */
  async karma(): Promise<Int> {
    await waitForGate("karma");
    return 3;
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Score

```ts title="Score.ts"
import { graphql, readFragment } from "relay-runtime";
import type { Score_user$key } from "./__generated__/Score_user.graphql";

/**
 * @relayField User.score: Int
 * @rootFragment Score_user
 */
export function score(key: Score_user$key): number {
  const user = readFragment(
    graphql`
      fragment Score_user on User @server {
        points
      }
    `,
    key,
  );
  return (user.points ?? 0) * 2;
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

## Level

```ts title="Level.ts"
import { graphql, readFragment, readInlineData } from "relay-runtime";
import type { LevelKarma_user$key } from "./__generated__/LevelKarma_user.graphql";
import type { Level_user$key } from "./__generated__/Level_user.graphql";

const karmaFragment = graphql`
  fragment LevelKarma_user on User @inline {
    karma
  }
`;

/**
 * @relayField User.level: String
 * @rootFragment Level_user
 */
export function level(key: Level_user$key): string {
  const user = readFragment(
    graphql`
      fragment Level_user on User @server {
        ...LevelKarma_user @defer(label: "karma")
      }
    `,
    key,
  );
  const karma = readInlineData(karmaFragment, user as LevelKarma_user$key);
  return `level ${karma.karma}`;
}
```

## Badges

```ts title="Badges.ts"
import { graphql, readFragment } from "relay-runtime";
import type { Badge } from "./server";
import type { Badges_user$key } from "./__generated__/Badges_user.graphql";
import type { WrongBadge_user$key } from "./__generated__/WrongBadge_user.graphql";

/**
 * @relayField User.badge: Badge
 * @rootFragment Badges_user
 */
export function badge(key: Badges_user$key): Badge {
  const user = readFragment(
    graphql`
      fragment Badges_user on User @server {
        points
      }
    `,
    key,
  );
  return (user.points ?? 0) > 10 ? "GOLD" : "SILVER";
}

/**
 * @relayField User.wrongBadge: Badge
 * @rootFragment WrongBadge_user
 */
export function wrongBadge(key: WrongBadge_user$key): Badge {
  readFragment(
    graphql`
      fragment WrongBadge_user on User @server {
        id
      }
    `,
    key,
  );
  return "PLATINUM" as Badge;
}
```

## Broken

```ts title="Broken.ts"
import { graphql, readFragment } from "relay-runtime";
import type { Broken_user$key } from "./__generated__/Broken_user.graphql";

/**
 * @relayField User.broken: Int
 * @rootFragment Broken_user
 */
export function broken(key: Broken_user$key): number {
  readFragment(
    graphql`
      fragment Broken_user on User @server {
        id
      }
    `,
    key,
  );
  throw new Error("Broken resolver");
}
```

## Out Of Range

```ts title="OutOfRange.ts"
import { graphql, readFragment } from "relay-runtime";
import type { OutOfRange_user$key } from "./__generated__/OutOfRange_user.graphql";

const rootFragment = graphql`
  fragment OutOfRange_user on User @server {
    id
  }
`;

/**
 * @relayField User.ratio: Float
 * @rootFragment OutOfRange_user
 */
export function ratio(key: OutOfRange_user$key): number {
  readFragment(rootFragment, key);
  return Infinity;
}

/**
 * @relayField User.huge: Int
 * @rootFragment OutOfRange_user
 */
export function huge(key: OutOfRange_user$key): number {
  readFragment(rootFragment, key);
  return 2 ** 31;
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
        level
        score
        badge
        broken @catch(to: RESULT)
        wrongBadge @catch(to: RESULT)
        ratio @catch(to: RESULT)
        huge @catch(to: RESULT)
      }
    `,
    props.user,
  );
  return (
    <ul>
      <li>Label: {user.label}</li>
      <li>Level: {user.level}</li>
      <li>Score: {user.score}</li>
      <li>Badge: {user.badge}</li>
      <li>Broken: {JSON.stringify(user.broken)}</li>
      <li>Wrong badge: {JSON.stringify(user.wrongBadge)}</li>
      <li>Ratio: {JSON.stringify(user.ratio)}</li>
      <li>Huge: {JSON.stringify(user.huge)}</li>
      <li>
        Types: {typeof user.label} {typeof user.score} {typeof user.badge}
      </li>
      <li>Is GOLD: {String(user.badge === "GOLD")}</li>
      <li>Score plus one: {(user.score ?? 0) + 1}</li>
    </ul>
  );
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Card from "./Card";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          name
          score
          ...Card_user @alias(as: "card")
        }
      }
    `,
    {},
  );
  const viewer = data.viewer;
  return (
    <main>
      <h1>
        {viewer?.name}: score {viewer?.score}
      </h1>
      <Suspense fallback={<p>Loading card...</p>}>
        {viewer != null ? <Card user={viewer.card} /> : null}
      </Suspense>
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
wait "Ada: score 42"
wait "Loading card..."
release "label"
release "karma"
wait "Label: Dr. Ada"
wait "Level: level 3"
wait "Badge: GOLD"
wait "Types: string number string"
wait "Is GOLD: true"
wait "Score plus one: 43"
```
