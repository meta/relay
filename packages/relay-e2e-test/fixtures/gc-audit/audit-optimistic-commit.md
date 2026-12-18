# GC read audit — optimistic update committed by the server (dry GC)

After the dry collection that would remove `settings`, a mutation writes `settings` optimistically, and the server response then writes all its fields. When the optimistic update ends, no new collection runs because no collection was stopped. The settings page reads the committed data: no finding. The real-GC control is `twin-optimistic-commit`.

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

/** @gqlMutationField */
export function saveTheme(theme: string): Settings {
  return { id: "settings", theme, fontSize: 16 };
}
```

## App

```tsx title="App.tsx"
import { Suspense, useState, useSyncExternalStore } from "react";
import {
  RelayEnvironmentProvider,
  commitMutation,
  useLazyLoadQuery,
} from "react-relay";
import {
  graphql,
  Environment,
  LogEvent,
  RecordSource,
  Store,
} from "relay-runtime";
import { createGCReadAuditor } from "relay-runtime/experimental";
import { gratsNetwork } from "../GratsNetwork";
import { AppHomeQuery } from "./__generated__/AppHomeQuery.graphql";
import { AppSaveThemeMutation } from "./__generated__/AppSaveThemeMutation.graphql";
import { AppSettingsQuery } from "./__generated__/AppSettingsQuery.graphql";

const auditor = createGCReadAuditor({
  onFinding: (finding) => console.log(`finding: ${JSON.stringify(finding)}`),
});
let gcCount = 0;
const gcListeners = new Set<() => void>();
const store = new Store(new RecordSource(), {
  gcDryRun_EXPERIMENTAL: true,
  gcReleaseBufferSize: 0,
  log: auditor.log,
  gcObserver_EXPERIMENTAL: {
    onDryCollection: (result) => {
      auditor.observer.onDryCollection(result);
      const removed = [...result.unreferencedIDs].sort();
      console.log(`dry gc: would remove ${removed.join(", ") || "nothing"}`);
      gcCount += 1;
      gcListeners.forEach((listener) => listener());
    },
    onRead: auditor.observer.onRead,
    onLiveResolverPromise: auditor.observer.onLiveResolverPromise,
  },
});
const environment = new Environment({
  network: gratsNetwork,
  store,
  log: (event: LogEvent) => {
    auditor.log(event);
    if (event.name === "network.start") {
      console.log(`network: ${event.params.name}`);
    }
  },
});

function Report() {
  return (
    <button
      onClick={() => console.log(`counts: ${JSON.stringify({ ...auditor.getCounts(), reads: undefined })}`)}
    >
      Report
    </button>
  );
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

function Save() {
  return (
    <button
      onClick={() => {
        console.log("save: commit");
        commitMutation<AppSaveThemeMutation>(environment, {
          mutation: graphql`
            mutation AppSaveThemeMutation($theme: String!) {
              saveTheme(theme: $theme) {
                id
                theme
                fontSize
              }
            }
          `,
          variables: { theme: "light" },
          optimisticUpdater: (proxyStore) => {
            const settings =
              proxyStore.get("settings") ??
              proxyStore.create("settings", "Settings");
            settings.setValue("settings", "id");
            settings.setValue("light", "theme");
            settings.setValue(16, "fontSize");
            proxyStore.getRoot().setLinkedRecord(settings, "settings");
          },
          onCompleted: () => console.log("save: done"),
        });
      }}
    >
      Save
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
      <Save />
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
click button "Save"
click button "Settings"
wait "Theme: light, size 16"
click button "Report"
```
