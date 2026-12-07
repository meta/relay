# A Handed-Off @module Root Whose Normalization Loaded Late Stays Through GC

A client fragment that a `@server` query hands off selects `@module` data.
The browser's operation loader loads the module's normalization only after
the handoff ended, so the root's execution completes only once the module's
data is published. The page holds the handoff, so when the reader unmounts
and garbage collection runs, the root's records stay, the module's data
included, and the reader that mounts again shows them with no request.

The client component creates its own Environment once it mounted in the
browser (the server renders a placeholder): its operation loader waits for
the `load` button before it loads a normalization, and its Store collects a
released root at once.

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

/** @gqlUnion */
type NameRenderer = PlainTextRenderer | MarkdownRenderer;

/** @gqlType */
type PlainTextRenderer = {
  __typename: "PlainTextRenderer";
  /** @gqlField */
  plaintext: string;
};

/** @gqlType */
type MarkdownRenderer = {
  __typename: "MarkdownRenderer";
  /** @gqlField */
  markdown: string;
};

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
  /** @gqlField */
  nameRenderer: NameRenderer;
};

/** @gqlQueryField */
export function viewer(): User {
  return {
    id: "4",
    name: "Ada",
    nameRenderer: { __typename: "PlainTextRenderer", plaintext: "Ada L." },
  };
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import LateLoaderCard from "./LateLoaderCard";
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
      {data.viewer != null ? <LateLoaderCard user={data.viewer.card} /> : null}
    </main>
  );
}
```

## Late Loader Card

```tsx title="LateLoaderCard.tsx"
"use client";

import React, { Suspense, useEffect, useState } from "react";
import { RelayEnvironmentProvider, useFragment } from "react-relay";
import MatchContainerModule from "react-relay/relay-hooks/MatchContainer";
import { installRelayHandoff } from "react-relay/rsc-client_EXPERIMENTAL";
import {
  Environment,
  Network,
  Observable,
  RecordSource,
  Store,
  graphql,
} from "relay-runtime";
import type { Card_user$key } from "./__generated__/Card_user.graphql";

const MatchContainer = MatchContainerModule as unknown as React.ComponentType<any>;

const lazyCache = new Map<unknown, React.ComponentType<any>>();

function moduleLoader(provider: unknown): React.ComponentType<any> {
  if (!lazyCache.has(provider)) {
    lazyCache.set(
      provider,
      React.lazy(provider as () => Promise<{ default: React.ComponentType<any> }>),
    );
  }
  return lazyCache.get(provider)!;
}

let loadsOpen = false;
const waitingLoads: Array<() => void> = [];

function openLoads() {
  loadsOpen = true;
  waitingLoads.splice(0).forEach((resolve) => resolve());
}

function createEnvironment() {
  const operations = new Map<unknown, unknown>();
  const operationLoader = {
    get: (reference: unknown) => (operations.get(reference) ?? null) as any,
    async load(reference: unknown) {
      if (!loadsOpen) {
        await new Promise<void>((resolve) => waitingLoads.push(resolve));
      }
      const { default: operation } = await (reference as () => Promise<{
        default: unknown;
      }>)();
      operations.set(reference, operation);
      return operation as any;
    },
  };
  const store = new Store(new RecordSource(), {
    gcReleaseBufferSize: 0,
    operationLoader,
  });
  const environment = new Environment({
    network: Network.create(() => Observable.create(() => {})),
    operationLoader,
    store,
  });
  // The page is never rendered again from the server.
  installRelayHandoff(environment, { useRefresh: () => () => {} });
  return { environment, store };
}

function Card(props: { user: Card_user$key }) {
  const user = useFragment(
    graphql`
      fragment Card_user on User {
        name
        nameRenderer {
          ...PlainTextView_renderer @module(name: "./PlainTextView")
          ...MarkdownView_renderer @module(name: "./MarkdownView")
        }
      }
    `,
    props.user,
  );
  return (
    <section>
      <h2>Card for {user.name}</h2>
      <Suspense fallback={<p>Loading renderer</p>}>
        <MatchContainer match={user.nameRenderer} loader={moduleLoader} />
      </Suspense>
    </section>
  );
}

export default function LateLoaderCard(props: { user: Card_user$key }) {
  const [created, setCreated] = useState<ReturnType<
    typeof createEnvironment
  > | null>(null);
  useEffect(() => {
    setCreated(createEnvironment());
  }, []);
  if (created == null) {
    return <p>Mounting</p>;
  }
  return <Controls created={created} user={props.user} />;
}

function Controls(props: {
  created: ReturnType<typeof createEnvironment>;
  user: Card_user$key;
}) {
  const { environment, store } = props.created;
  const [shown, setShown] = useState(true);
  return (
    <div>
      <button onClick={openLoads}>load</button>
      <button onClick={() => setShown(false)}>unmount</button>
      <button onClick={() => (store as unknown as { __gc: () => void }).__gc()}>
        gc
      </button>
      <button onClick={() => setShown(true)}>show</button>
      {shown ? (
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={<p>Loading card</p>}>
            <Card user={props.user} />
          </Suspense>
        </RelayEnvironmentProvider>
      ) : (
        <p>Card unmounted</p>
      )}
    </div>
  );
}
```

## Plain Text View

```tsx title="PlainTextView.tsx"
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function PlainTextView(props: any) {
  const data = useFragment(
    graphql`
      fragment PlainTextView_renderer on PlainTextRenderer {
        plaintext
      }
    `,
    props.renderer,
  );
  return <p>Plain: {data.plaintext}</p>;
}
```

## Markdown View

```tsx title="MarkdownView.tsx"
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function MarkdownView(props: any) {
  const data = useFragment(
    graphql`
      fragment MarkdownView_renderer on MarkdownRenderer {
        markdown
      }
    `,
    props.renderer,
  );
  return <p>Markdown: {data.markdown}</p>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Card for Ada"
click button "load"
wait "Plain: Ada L."
click button "unmount"
wait "Card unmounted"
click button "gc"
click button "show"
wait "Plain: Ada L."
```
