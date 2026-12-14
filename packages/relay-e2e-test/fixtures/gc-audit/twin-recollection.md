# GC read audit — removed again after a full restore twin (real GC)

TEMPORARY (kt-0k1d). Real-GC control for `audit-recollection`.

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
import type { ID, Int } from "grats";

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
};

/** @gqlType */
type Settings = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  theme: string;
  /** @gqlField */
  fontSize: Int;
};

/** @gqlQueryField */
export function viewer(): User {
  return { id: "alice", name: "Alice" };
}

/** @gqlQueryField */
export function settings(): Settings {
  return { id: "settings", theme: "dark", fontSize: 14 };
}
```

## App

```tsx title="App.tsx"
import { Suspense, useState, useSyncExternalStore } from "react";
import {
  RelayEnvironmentProvider,
  fetchQuery,
  useLazyLoadQuery,
} from "react-relay";
import {
  createOperationDescriptor,
  getRequest,
  graphql,
  Environment,
  LogEvent,
  RecordSource,
  Store,
} from "relay-runtime";
import { gratsNetwork } from "../GratsNetwork";
import { AppHomeQuery } from "./__generated__/AppHomeQuery.graphql";
import { AppSettingsQuery } from "./__generated__/AppSettingsQuery.graphql";
import { AppRefreshQuery } from "./__generated__/AppRefreshQuery.graphql";

let recordsBeforeGC: string[] = [];
let gcCount = 0;
const gcListeners = new Set<() => void>();

function logGC(event: LogEvent) {
  if (event.name === "store.gc.start") {
    recordsBeforeGC = store.getSource().getRecordIDs();
  } else if (event.name === "store.gc.end" && gcListeners.size > 0) {
    const kept = store.getSource().getRecordIDs();
    const removed = recordsBeforeGC.filter((id) => !kept.includes(id)).sort();
    console.log(`gc: removed ${removed.join(", ") || "nothing"}`);
    gcCount += 1;
    gcListeners.forEach((listener) => listener());
  }
}

const store = new Store(new RecordSource(), {
  gcReleaseBufferSize: 0,
  log: logGC,
});
const environment = new Environment({
  network: gratsNetwork,
  store,
  log: (event: LogEvent) => {
    if (event.name === "network.start") {
      console.log(`network: ${event.params.name}`);
    }
  },
});

function Report() {
  return <button onClick={() => console.log("report")}>Report</button>;
}

function GCCount() {
  const count = useSyncExternalStore(
    (listener) => {
      gcListeners.add(listener);
      return () => {
        gcListeners.delete(listener);
      };
    },
    () => gcCount,
  );
  return <footer>Garbage collections: {count}</footer>;
}

function Home() {
  const data = useLazyLoadQuery<AppHomeQuery>(
    graphql`
      query AppHomeQuery {
        viewer {
          id
          name
        }
      }
    `,
    {},
  );
  return <main>Hello, {data.viewer?.name}</main>;
}

function SettingsPage() {
  const data = useLazyLoadQuery<AppSettingsQuery>(
    graphql`
      query AppSettingsQuery {
        settings {
          id
          theme
          fontSize
        }
      }
    `,
    {},
  );
  return (
    <aside>
      Theme: {data.settings?.theme}, size {data.settings?.fontSize}
    </aside>
  );
}

function Refresh() {
  return (
    <button
      onClick={() => {
        console.log("refresh: settings");
        const query = graphql`
          query AppRefreshQuery {
            settings {
              id
              theme
              fontSize
            }
          }
        `;
        const operation = createOperationDescriptor(getRequest(query), {});
        // Retained while it loads, then released, as a page that unmounts.
        const retain = environment.retain(operation);
        fetchQuery<AppRefreshQuery>(environment, query, {}).subscribe({
          complete: () => {
            console.log("refresh: settings done, released");
            retain.dispose();
          },
        });
      }}
    >
      Refresh settings
    </button>
  );
}

function Pages() {
  const [page, setPage] = useState("Home");
  return (
    <>
      <nav>
        {["Home", "Settings"].map((name) => (
          <button
            key={name}
            onClick={() => {
              console.log(`navigate: ${name}`);
              setPage(name);
            }}
          >
            {name}
          </button>
        ))}
      </nav>
      <Suspense fallback={<aside>Loading settings...</aside>}>
        {page === "Settings" ? <SettingsPage /> : null}
      </Suspense>
    </>
  );
}

export default function TestApp() {
  return (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={<main>Loading...</main>}>
        <Home />
      </Suspense>
      <Pages />
      <GCCount />
      <Refresh />
      <Report />
    </RelayEnvironmentProvider>
  );
}
```

## Steps

```steps
wait "Hello, Alice"
click button "Settings"
wait "Theme: dark, size 14"
click button "Home"
wait "Garbage collections: 1"
click button "Refresh settings"
wait "Garbage collections: 2"
click button "Settings"
wait "Theme: dark, size 14"
click button "Report"
```
