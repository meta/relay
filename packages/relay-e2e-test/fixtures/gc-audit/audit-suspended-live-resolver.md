# GC read audit — suspended live resolver read after the collection (dry GC)

TEMPORARY (kt-0k1d, local prototype). As `audit-retained-resolver`, but the profile renders again while the upload still suspends `avatar`, after the dry collection that would remove its live resolver record. The read reports the record in `missingLiveResolverFields`, so the finding has `liveResolverSuspended`. The real-GC twin throws at that render.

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

/** @gqlField */
export function profilePicture(user: User, args: { size: Int }): string {
  return `${user.id}-${args.size}.jpg`;
}

/** @gqlType */
type Settings = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  theme: string;
};

/** @gqlQueryField */
export function viewer(): User {
  return { id: "alice", name: "Alice" };
}

/** @gqlQueryField */
export function settings(): Settings {
  return { id: "settings", theme: "dark" };
}
```

## Avatar

An upload store outside Relay, and the live resolver `User.avatar`.

```ts title="Avatar.ts"
import { graphql, readFragment, suspenseSentinel } from "relay-runtime";
import type { LiveState } from "relay-runtime";
import { AvatarFragment$key } from "./__generated__/AvatarFragment.graphql";

let upload: "none" | "uploading" | "done" = "none";
const listeners = new Set<() => void>();

function updateUpload(next: "none" | "uploading" | "done") {
  upload = next;
  listeners.forEach((listener) => listener());
}

export function startUpload() {
  updateUpload("uploading");
}

export function finishUpload() {
  updateUpload("done");
}

/**
 * @relayField User.avatar: String
 * @rootFragment AvatarFragment
 * @live
 */
export function avatar(
  key: AvatarFragment$key,
): LiveState<string | null | undefined> {
  const user = readFragment(
    graphql`
      fragment AvatarFragment on User
      @argumentDefinitions(size: { type: "Int!" }) {
        profilePicture(size: $size)
      }
    `,
    key,
  );
  return {
    read: () => {
      if (upload === "uploading") {
        return suspenseSentinel();
      }
      return upload === "done" ? "photo.jpg" : user.profilePicture;
    },
    subscribe: (callback) => {
      listeners.add(callback);
      console.log(`uploads: subscribed (listeners: ${listeners.size})`);
      return () => {
        listeners.delete(callback);
        console.log(`uploads: unsubscribed (listeners: ${listeners.size})`);
      };
    },
  };
}
```

## App

```tsx title="App.tsx"
import { Suspense, useState, useSyncExternalStore } from "react";
import { RelayEnvironmentProvider, useLazyLoadQuery } from "react-relay";
import {
  graphql,
  Environment,
  LogEvent,
  RecordSource,
  Store,
} from "relay-runtime";
import { createGCReadAuditor } from "relay-runtime/experimental";
import { gratsNetwork } from "../GratsNetwork";
import { finishUpload, startUpload } from "./Avatar";
import { AppProfileQuery } from "./__generated__/AppProfileQuery.graphql";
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
      onClick={() => console.log(`counts: ${JSON.stringify(auditor.getCounts())}`)}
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



function Profile({ renderCount }: { renderCount: number }) {
  const data = useLazyLoadQuery<AppProfileQuery>(
    graphql`
      query AppProfileQuery {
        viewer {
          id
          name
          avatar(size: 64)
        }
      }
    `,
    {},
  );
  return (
    <main>
      {data.viewer?.name}: {data.viewer?.avatar} (render {renderCount})
    </main>
  );
}

function SettingsPage() {
  const data = useLazyLoadQuery<AppSettingsQuery>(
    graphql`
      query AppSettingsQuery {
        settings {
          id
          theme
        }
      }
    `,
    {},
  );
  return <aside>Theme: {data.settings?.theme}</aside>;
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
  const [renderCount, setRenderCount] = useState(0);
  return (
    <RelayEnvironmentProvider environment={environment}>
      <button
        onClick={() => {
          console.log("uploads: start");
          startUpload();
        }}
      >
        Upload photo
      </button>
      <button
        onClick={() => {
          console.log("uploads: finish");
          finishUpload();
        }}
      >
        Finish upload
      </button>
      <button
        onClick={() => {
          console.log("rerender");
          // Outside the click, as an update from elsewhere in the app.
          setTimeout(() => setRenderCount((count) => count + 1), 0);
        }}
      >
        Rerender
      </button>
      <Suspense fallback={<main>Loading profile...</main>}>
        <Profile renderCount={renderCount} />
      </Suspense>
      <Pages />
      <GCCount />
      <Report />
    </RelayEnvironmentProvider>
  );
}
```

## Steps

```steps
wait "Alice: alice-64.jpg (render 0)"
click button "Upload photo"
wait "Loading profile..."
click button "Settings"
wait "Theme: dark"
click button "Home"
wait "Garbage collections: 1"
click button "Rerender"
wait "Loading profile..."
click button "Finish upload"
wait "Alice: photo.jpg (render 1)"
click button "Report"
```
