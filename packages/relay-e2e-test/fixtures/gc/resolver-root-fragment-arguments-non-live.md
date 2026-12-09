# Garbage Collection — Live Field Behind a Resolver With Root Fragment Arguments

The upload query reads `User.uploadStatus(context: "profile")`, a resolver
that is not `@live`. Its root fragment takes the `context` argument and reads
the server field `uploadTitle(context: $context)` and, through the client
edge `User.currentUpload`, the `@live` field `Upload.progress`. `progress`
reads an upload store outside Relay. When the upload store changes, Relay
updates `progress` and the `uploadStatus` record that depends on it, so the
query that reads `uploadStatus` renders again.

The upload query stays mounted, so garbage collection must keep the records
that it reads, `client:alice:$r:uploadStatus(context:"profile")` among them.
If the collection removed that record but kept `progress`, the next update
of `progress` would notify no subscriber, and the panel would keep its old
value without an error. The sequence:

1. The upload advances to 50%, and the panel shows it.
2. The user opens and closes the settings page. This releases the settings
   query. The collection that follows removes `settings` and keeps the
   `uploadStatus` record and the records behind `currentUpload`.
3. The upload advances to 100%, and the panel shows it.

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
import type { ID } from "grats";

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
};

/** @gqlField */
export function uploadTitle(_user: User, args: { context: string }): string {
  return `Photo for ${args.context}`;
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
  return { id: "alice" };
}

/** @gqlQueryField */
export function settings(): Settings {
  return { id: "settings", theme: "dark" };
}
```

## Uploads

An upload store outside Relay, the resolver type `Upload` with the live
resolver `Upload.progress`, the client edge `User.currentUpload`, and the
resolver `User.uploadStatus`.

```ts title="Uploads.ts"
import { graphql, readFragment } from "relay-runtime";
import type { LiveState } from "relay-runtime";
import { UploadStatusFragment$key } from "./__generated__/UploadStatusFragment.graphql";

let percent = 0;
const listeners = new Set<() => void>();

export function advanceUpload() {
  percent += 50;
  listeners.forEach((listener) => listener());
}

/**
 * @relayType Upload
 */
export function Upload(id: string): { id: string } {
  return { id };
}

/**
 * @relayField Upload.progress: Int
 * @live
 */
export function progress(_upload: { id: string }): LiveState<number> {
  return {
    read: () => percent,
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

/**
 * @relayField User.currentUpload: Upload
 */
export function currentUpload(): { id: string } {
  return { id: "photo" };
}

/**
 * @relayField User.uploadStatus: String
 * @rootFragment UploadStatusFragment
 */
export function uploadStatus(key: UploadStatusFragment$key): string {
  const data = readFragment(
    graphql`
      fragment UploadStatusFragment on User
      @argumentDefinitions(context: { type: "String!" }) {
        uploadTitle(context: $context)
        currentUpload {
          progress
        }
      }
    `,
    key,
  );
  return `${data.uploadTitle}: ${data.currentUpload?.progress}%`;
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
import { advanceUpload } from "./Uploads";
import { AppUploadQuery } from "./__generated__/AppUploadQuery.graphql";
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

function UploadPanel() {
  const data = useLazyLoadQuery<AppUploadQuery>(
    graphql`
      query AppUploadQuery {
        viewer {
          id
          uploadStatus(context: "profile")
        }
      }
    `,
    {},
  );
  return <main>{data.viewer?.uploadStatus}</main>;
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
          console.log("uploads: advance");
          advanceUpload();
        }}
      >
        Advance upload
      </button>
      <Suspense fallback={<main>Loading upload...</main>}>
        <UploadPanel />
      </Suspense>
      <Pages />
      <GCCount />
    </RelayEnvironmentProvider>
  );
}
```

## Steps

```steps
wait "Photo for profile: 0%"
click button "Advance upload"
wait "Photo for profile: 50%"
click button "Settings"
wait "Theme: dark"
click button "Home"
wait "Garbage collections: 1"
click button "Advance upload"
wait "Photo for profile: 100%"
```
