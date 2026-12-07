# Two roots that read one RSC field hand off one rendering of it

A server query hands off two client fragments on the same user (reached at two
paths) that select the same `RelayRscValue` field: one in its first wave, and
one `@defer`red. The field's component counts its renderings in the request.
Both roots hand off the same element, so the server renders the field once.
On the server, a second reader of the first wave renders its card only after
the deferred wave arrived (it waits on a server-only delay, as a cold server
can). The server HTML and the hydrated page show that one rendering, with no
hydration error.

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

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}

/** The same user, reached at another path. */
/** @gqlQueryField */
export function author(): User {
  return new User();
}
```

## Label Card

Each rendering of the field in a request counts itself.

```tsx title="LabelCard.tsx"
import { cache, type ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { LabelCard_user$key } from "./__generated__/LabelCard_user.graphql";

const renders = cache(() => ({ count: 0 }));

/**
 * @relayField User.labelCard: RelayRscValue
 * @rootFragment LabelCard_user
 */
const labelCardFragment = graphql`
  fragment LabelCard_user on User @server {
    name
  }
`;

export function LabelCard(props: {
  user: LabelCard_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(labelCardFragment, props.user);
  const counter = renders();
  counter.count++;
  return (
    <span>
      {user.name}, rendering {counter.count}
    </span>
  );
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import { FirstWave, LaterWave } from "./Waves";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          ...Waves_first @alias(as: "first")
        }
        author {
          ...Waves_later @alias(as: "later") @defer
        }
      }
    `,
    {},
  );
  const { viewer, author } = data;
  if (viewer == null || author == null) {
    return <p>No user</p>;
  }
  return (
    <main>
      <FirstWave user={viewer.first} />
      <Suspense fallback={<p>Loading later wave...</p>}>
        <LaterWave user={author.later} />
      </Suspense>
    </main>
  );
}
```

## Waves

```tsx title="Waves.tsx"
"use client";

import { Suspense, use } from "react";
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { Waves_first$key } from "./__generated__/Waves_first.graphql";
import type { Waves_later$key } from "./__generated__/Waves_later.graphql";

const firstWaveFragment = graphql`
  fragment Waves_first on User {
    labelCard
  }
`;

// On the server only, the first wave's card waits 300 ms before it reads,
// once for each fragment reference: the later wave arrives meanwhile.
const serverDelays = new WeakMap<object, Promise<void>>();
function serverDelay(key: object): Promise<void> | null {
  if (typeof window !== "undefined") {
    return null;
  }
  let delay = serverDelays.get(key);
  if (delay == null) {
    delay = new Promise((resolve) => setTimeout(resolve, 300));
    serverDelays.set(key, delay);
  }
  return delay;
}

export function FirstWave(props: { user: Waves_first$key }) {
  const data = useFragment(firstWaveFragment, props.user);
  return (
    <>
      <p>First wave: {data.labelCard == null ? "missing" : "handed off"}</p>
      <Suspense fallback={<p>Loading first wave card...</p>}>
        <FirstWaveCard user={props.user} />
      </Suspense>
    </>
  );
}

function FirstWaveCard(props: { user: Waves_first$key }) {
  const delay = serverDelay(props.user as object);
  if (delay != null) {
    use(delay);
  }
  const data = useFragment(firstWaveFragment, props.user);
  return <p>First wave card: {data.labelCard}</p>;
}

export function LaterWave(props: { user: Waves_later$key }) {
  const data = useFragment(
    graphql`
      fragment Waves_later on User {
        labelCard
      }
    `,
    props.user,
  );
  return <p>Later wave: {data.labelCard == null ? "missing" : "arrived"}</p>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Later wave: arrived"
```
