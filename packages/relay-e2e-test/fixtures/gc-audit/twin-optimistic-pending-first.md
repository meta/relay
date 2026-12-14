# GC read audit twin — optimistic update reverted while an earlier fetch is pending (real GC)

The real-GC control for `audit-optimistic-pending-first`: the page shows no settings after the revert, and the earlier request restores them.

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

let openGate: () => void = () => {};
const gate = new Promise<void>((resolve) => {
  openGate = resolve;
});

/** Lets the app deliver the outstanding settings response. */
export function deliverPendingResponse(): void {
  openGate();
}

let settingsRequests = 0;

/** @gqlQueryField */
export async function settings(): Promise<Settings> {
  settingsRequests++;
  if (settingsRequests > 1) {
    await gate;
  }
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
  graphql,
  Environment,
  LogEvent,
  RecordSource,
  Store,
} from "relay-runtime";
import { gratsNetwork } from "../GratsNetwork";
import { deliverPendingResponse } from "./server";
import { AppHomeQuery } from "./__generated__/AppHomeQuery.graphql";
import { AppSettingsQuery } from "./__generated__/AppSettingsQuery.graphql";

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

const SettingsQuery = graphql`
  query AppSettingsQuery {
    settings {
      id
      theme
      fontSize
    }
  }
`;

function SettingsPage() {
  const data = useLazyLoadQuery<AppSettingsQuery>(SettingsQuery, {});
  return (
    <aside>
      Theme: {data.settings?.theme}, size {data.settings?.fontSize}
    </aside>
  );
}

let preview: { dispose: () => void } | null = null;

function Preview() {
  return (
    <>
      <button
        onClick={() => {
          console.log("preview: apply");
          preview = environment.applyUpdate({
            storeUpdater: (proxyStore) => {
              const settings =
                proxyStore.get("settings") ??
                proxyStore.create("settings", "Settings");
              settings.setValue("settings", "id");
              settings.setValue("light", "theme");
              settings.setValue(16, "fontSize");
              proxyStore.getRoot().setLinkedRecord(settings, "settings");
            },
          });
        }}
      >
        Preview
      </button>
      <button
        onClick={() => {
          console.log("preview: revert");
          preview?.dispose();
        }}
      >
        Revert
      </button>
    </>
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
      <button
        onClick={() => {
          console.log("refresh: settings");
          fetchQuery<AppSettingsQuery>(environment, SettingsQuery, {}).subscribe({
            complete: () => console.log("refresh: done"),
          });
        }}
      >
        Refresh
      </button>
      <Preview />
      <button
        onClick={() => {
          console.log("server: deliver");
          deliverPendingResponse();
        }}
      >
        Deliver
      </button>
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
click button "Refresh"
click button "Preview"
click button "Settings"
wait "Theme: light, size 16"
click button "Revert"
click button "Deliver"
wait "Theme: dark, size 14"
click button "Report"
```
