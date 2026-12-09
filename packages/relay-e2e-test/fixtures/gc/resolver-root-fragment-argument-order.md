# Garbage Collection — Field Argument That Sorts After a Root Fragment Argument

The profile query reads `User.avatar(size: $size, zoom: 2)`, a `@live`
resolver. `zoom` is an argument of the field, and `size` is an argument of
its root fragment, set by the operation variable `$size`. `avatar` also reads
an upload store outside Relay. While an upload runs, it returns the suspense
sentinel, so the profile suspends.

The profile query stays mounted, so garbage collection must keep the records
that it reads. The reader stores the record of `avatar` under the field
arguments, then the root fragment arguments, each sorted by name:
`$r:avatar(zoom:2,size:64)`. One sort over all the arguments gives
`$r:avatar(size:64,zoom:2)`. `RelayReferenceMarker` finds the record with
the storage key of the resolver field in the normalization AST of the
operation, so that field lists the arguments in the reader's order. The
sequence:

1. The user starts an upload, and the profile suspends on `avatar`.
2. The user opens and closes the settings page. This releases the settings
   query. The collection that follows removes `settings` and keeps
   `client:alice:$r:avatar(zoom:2,size:64)`, which stays subscribed to the
   upload store.
3. The upload finishes, and the profile shows the uploaded photo at zoom 2.

The store keeps no released queries (`gcReleaseBufferSize: 0`), so each
release starts a collection.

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

An upload store outside Relay, and the live resolver `User.avatar`. Its
root fragment takes `size`, and the field takes `zoom`.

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
 * @relayField User.avatar(zoom: Int!): String
 * @rootFragment AvatarFragment
 * @live
 */
export function avatar(
  key: AvatarFragment$key,
  args: { zoom: number },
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
      return upload === "done"
        ? `photo@${args.zoom}x.jpg`
        : user.profilePicture;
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
import { gratsNetwork } from "../GratsNetwork";
import { finishUpload, startUpload } from "./Avatar";
import { AppProfileQuery } from "./__generated__/AppProfileQuery.graphql";
import { AppSettingsQuery } from "./__generated__/AppSettingsQuery.graphql";

let recordsBeforeGC: string[] = [];
let gcCount = 0;
const gcListeners = new Set<() => void>();

function logGC(event: LogEvent) {
  // Log only while the app is mounted (`GCCount` listens). A query's
  // temporary retain can expire after the harness unmounts the app, and
  // that collection would otherwise log into a later fixture.
  if (event.name === "store.gc.start") {
    recordsBeforeGC = store.getSource().getRecordIDs();
  } else if (event.name === "store.gc.end" && gcListeners.size > 0) {
    const kept = store.getSource().getRecordIDs().sort();
    const removed = recordsBeforeGC.filter((id) => !kept.includes(id)).sort();
    console.log(
      `gc: removed ${removed.join(", ") || "nothing"}; kept ${kept.join(", ")}`,
    );
    gcCount += 1;
    gcListeners.forEach((listener) => listener());
  }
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

const store = new Store(new RecordSource(), {
  gcReleaseBufferSize: 0,
  log: logGC,
});
const environment = new Environment({ network: gratsNetwork, store });

function Profile() {
  const data = useLazyLoadQuery<AppProfileQuery>(
    graphql`
      query AppProfileQuery($size: Int!) {
        viewer {
          id
          name
          avatar(size: $size, zoom: 2)
        }
      }
    `,
    { size: 64 },
  );
  return (
    <main>
      {data.viewer?.name}: {data.viewer?.avatar}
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
      <Suspense fallback={<main>Loading profile...</main>}>
        <Profile />
      </Suspense>
      <Pages />
      <GCCount />
    </RelayEnvironmentProvider>
  );
}
```

## Steps

```steps
wait "Alice: alice-64.jpg"
click button "Upload photo"
wait "Loading profile..."
click button "Settings"
wait "Theme: dark"
click button "Home"
wait "Garbage collections: 1"
click button "Finish upload"
wait "Alice: photo@2x.jpg"
```
