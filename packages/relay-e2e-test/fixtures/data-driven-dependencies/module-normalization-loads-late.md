# `@module` data that arrives after its payload

A plain client query reads a `@module` fragment that streams a list; the items
after the first wait for the "Send more" button. The operation loader resolves
each normalization 300 ms late (as a slow module fetch would), so the module's
component renders, finds the fragment's data missing and suspends before the
executor normalizes the first item.

Once the normalization loads, the executor publishes that item with no new
response. The component shows "Items: A" then, not at the request's next
network event, which here waits for the button.

## Relay Config

```json title="relay.config.json"
{
  "src": "./",
  "schema": "./schema.graphql",
  "language": "typescript"
}
```

## Server

```ts title="server.ts"
import { ID, Int } from "grats";

/** @gqlDirective on FIELD */
export function stream(args: {
  label?: string | null;
  initialCount: Int;
  if?: boolean | null;
}) {}

let sendMore = () => {};
const moreSent = new Promise<void>((resolve) => {
  sendMore = resolve;
});

export function releaseMore(): void {
  sendMore();
}

/** @gqlType */
class Item {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }
}

/** @gqlType */
class ListRenderer {
  __typename = "ListRenderer" as const;
  /** @gqlField */
  async *items(): AsyncIterable<Item> {
    yield new Item("1", "A");
    await moreSent;
    yield new Item("2", "B");
    yield new Item("3", "C");
  }
}

/** @gqlType */
type PlainRenderer = {
  __typename: "PlainRenderer";
  /** @gqlField */
  plaintext: string;
};

/** @gqlUnion */
type Renderer = ListRenderer | PlainRenderer;

/** @gqlType */
type Viewer = {
  /** @gqlField */
  renderer: Renderer;
};

/** @gqlQueryField */
export function viewer(): Viewer {
  return { renderer: new ListRenderer() };
}
```

## List Renderer

```tsx title="ListRendererView.tsx"
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function ListRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment ListRendererView_renderer on ListRenderer {
        items @stream(label: "ListItems", initialCount: 1) {
          id
          name
        }
      }
    `,
    props.renderer,
  );
  const names = (data.items ?? []).map((item: any) => item?.name).join(", ");
  return <p>Items: {names}</p>;
}
```

## Plain Renderer

```tsx title="PlainRendererView.tsx"
import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";

export default function PlainRendererView(props: any) {
  const data = useFragment(
    graphql`
      fragment PlainRendererView_renderer on PlainRenderer {
        plaintext
      }
    `,
    props.renderer,
  );
  return <p>Plain: {data.plaintext}</p>;
}
```

## App

```tsx title="App.tsx"
import React, { Suspense } from "react";
import { RelayEnvironmentProvider, useLazyLoadQuery } from "react-relay";
import { graphql, Environment, RecordSource, Store } from "relay-runtime";
import MatchContainer from "react-relay/relay-hooks/MatchContainer";
import { gratsNetwork } from "../GratsNetwork";
import { releaseMore } from "./server";

const operationLoader = {
  get(_reference: unknown) {
    return null;
  },
  load(reference: unknown) {
    if (typeof reference === "function") {
      return new Promise((resolve) => setTimeout(resolve, 300)).then(() =>
        (reference as () => Promise<any>)().then((m: any) => m.default),
      );
    }
    return Promise.resolve(null);
  },
};

const store = new Store(new RecordSource(), { operationLoader });
const testEnvironment = new Environment({
  network: gratsNetwork,
  operationLoader,
  store,
});

const lazyCache = new Map<unknown, React.ComponentType<any>>();
function moduleLoader(ref: unknown): React.ComponentType<any> {
  if (!lazyCache.has(ref)) {
    lazyCache.set(
      ref,
      React.lazy(ref as () => Promise<{ default: React.ComponentType<any> }>),
    );
  }
  return lazyCache.get(ref)!;
}

function Card() {
  const data = useLazyLoadQuery<any>(
    graphql`
      query AppQuery {
        viewer {
          renderer {
            ...ListRendererView_renderer @module(name: "./ListRendererView")
            ...PlainRendererView_renderer @module(name: "./PlainRendererView")
          }
        }
      }
    `,
    {},
  );
  return (
    <section>
      <button onClick={releaseMore}>Send more</button>
      <Suspense fallback={<div>Loading renderer</div>}>
        <MatchContainer match={data.viewer?.renderer} loader={moduleLoader} props={{}} />
      </Suspense>
    </section>
  );
}

export default function TestApp() {
  return (
    <RelayEnvironmentProvider environment={testEnvironment}>
      <Suspense fallback={<div>Loading...</div>}>
        <Card />
      </Suspense>
    </RelayEnvironmentProvider>
  );
}
```

## Steps

```steps
wait "Items: A"
click button "Send more"
wait "Items: A, B, C"
```
