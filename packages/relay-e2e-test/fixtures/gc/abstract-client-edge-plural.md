# Garbage Collection — Plural Client Edge to a Client Interface

The wizard query reads `Query.steps`, a plural client edge to the client
interface `WizardStep`. Its resolver returns one `MediaStep` and one
`TextStep`, each named by `__typename`. The query reads `title` on every
step, the `@live` field `MediaStep.photo`, and `TextStep.body`. `photo` reads
an upload store outside Relay. While an upload runs, it returns the suspense
sentinel, so the wizard suspends.

The wizard query stays mounted, so garbage collection must keep the records
that it reads. The edge's field in the normalization AST has no concrete
type, so `RelayReferenceMarker` builds the ID of each step from the
`__typename` in the resolver's value, as the reader does. The sequence:

1. The user starts an upload, and the wizard suspends on `photo`.
2. The user opens and closes the settings page. This releases the settings
   query. The collection that follows removes `settings` and keeps both
   steps and their resolver records. `photo` stays subscribed to the upload
   store.
3. The upload finishes, and the wizard shows the uploaded photo.

`abstract-client-edge.md` covers a singular client edge to a client
interface.

The store keeps no released queries (`gcReleaseBufferSize: 0`), so each
release starts a collection.

## Relay Config

The feature flag lets a client edge point to a client interface.

```json title="relay.config.json"
{
  "src": "./",
  "schema": "./schema.graphql",
  "schemaExtensions": ["./schema-extensions"],
  "language": "typescript",
  "featureFlags": {
    "relay_resolver_enable_interface_output_type": { "kind": "enabled" }
  }
}
```

## Server

```ts title="server.ts"
import type { ID } from "grats";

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

## Schema Extension

```graphql title="schema-extensions/extension.graphql"
interface WizardStep {
  id: ID!
  title: String
}
```

## Wizard Steps

An upload store outside Relay, the resolver type `MediaStep` that implements
`WizardStep`, and the plural client edge `Query.steps`.

```ts title="WizardSteps.ts"
import { suspenseSentinel } from "relay-runtime";
import type { LiveState } from "relay-runtime";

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
 * @relayType MediaStep implements WizardStep
 */
export function MediaStep(id: string): { id: string } {
  return { id };
}

/**
 * @relayField MediaStep.title: String
 */
export function title(_step: { id: string }): string {
  return "Media";
}

/**
 * @relayField MediaStep.photo: String
 * @live
 */
export function photo(_step: { id: string }): LiveState<string> {
  return {
    read: () => {
      if (upload === "uploading") {
        return suspenseSentinel();
      }
      return upload === "done" ? "photo.jpg" : "none";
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

/**
 * @relayField Query.steps: [WizardStep]
 */
export function steps(): Array<
  { id: string; __typename: "MediaStep" } | { id: string; __typename: "TextStep" }
> {
  return [
    { id: "intro", __typename: "TextStep" },
    { id: "media", __typename: "MediaStep" },
  ];
}
```

## Text Step

The resolver type `TextStep`, which also implements `WizardStep`.

```ts title="TextStep.ts"
/**
 * @relayType TextStep implements WizardStep
 */
export function TextStep(id: string): { id: string } {
  return { id };
}

/**
 * @relayField TextStep.title: String
 */
export function title(_step: { id: string }): string {
  return "Intro";
}

/**
 * @relayField TextStep.body: String
 */
export function body(_step: { id: string }): string {
  return "Welcome";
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
import { finishUpload, startUpload } from "./WizardSteps";
import { AppWizardQuery } from "./__generated__/AppWizardQuery.graphql";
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

function Wizard() {
  const data = useLazyLoadQuery<AppWizardQuery>(
    graphql`
      query AppWizardQuery {
        viewer {
          id
          name
        }
        steps {
          title
          ... on MediaStep {
            photo
          }
          ... on TextStep {
            body
          }
        }
      }
    `,
    {},
  );
  return (
    <main>
      {data.viewer?.name}:{" "}
      {data.steps
        ?.map((step) => `${step?.title} (${step?.photo ?? step?.body})`)
        .join(", ")}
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
      <Suspense fallback={<main>Loading wizard...</main>}>
        <Wizard />
      </Suspense>
      <Pages />
      <GCCount />
    </RelayEnvironmentProvider>
  );
}
```

## Steps

```steps
wait "Alice: Intro (Welcome), Media (none)"
click button "Upload photo"
wait "Loading wizard..."
click button "Settings"
wait "Theme: dark"
click button "Home"
wait "Garbage collections: 1"
click button "Finish upload"
wait "Alice: Intro (Welcome), Media (photo.jpg)"
```
