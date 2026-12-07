# Client-Rooted Query with a Deferred Fragment graphql 17 Leaves Out

A client-rooted query that reads an RSC field defers a fragment whose only
field the query already selects, and that fragment defers another. graphql 17
sends no result for the outer fragment, because the initial payload already
has its field, and announces only the inner one; graphql 16 sends both
fragments whole. The client receives the payloads in the format the server
used and reads them as it reads any response in that format: the outer
fragment renders from the initial payload's data, and the inner one once its
result arrives.

## Relay Config

```json title="relay.config.json"
{
  "src": "./",
  "schema": "./schema.graphql",
  "language": "typescript",
  "persistConfig": {
    "file": "./persisted-queries.json"
  },
  "featureFlags": {
    "enable_relay_rsc": true
  },
  "relayRsc": {
    "mode": "cometjs"
  },
  "rscNodeType": {
    "name": "ReactNode",
    "path": "react"
  }
}
```

## Server

`bio` waits for the `bio` gate.

```ts title="server.ts"
import { ID } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";

  /** @gqlField */
  async bio(): Promise<string> {
    await waitForGate("bio");
    return "Wrote the first program.";
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Profile Panel

```tsx title="ProfilePanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { ProfilePanel_user$key } from "./__generated__/ProfilePanel_user.graphql";

/**
 * @relayField User.profilePanel(greeting: String!): RelayRscValue
 * @rootFragment ProfilePanel_user
 */
const profilePanelFragment = graphql`
  fragment ProfilePanel_user on User @server {
    name
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: { greeting: string };
}): ReactNode {
  const user = useServerFragment(profilePanelFragment, props.user);
  return (
    <p>
      {props.args.greeting}, {user.name}
    </p>
  );
}
```

## Page

```tsx title="Page.tsx"
import ClientProfile from "./ClientProfile";

export default function Page() {
  return (
    <main>
      <ClientProfile />
    </main>
  );
}
```

## Client Profile

```tsx title="ClientProfile.tsx"
"use client";

import { Suspense } from "react";
import { useFragment, useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { ClientProfileQuery } from "./__generated__/ClientProfileQuery.graphql";
import type { ClientProfile_bio$key } from "./__generated__/ClientProfile_bio.graphql";
import type { ClientProfile_name$key } from "./__generated__/ClientProfile_name.graphql";

function Bio(props: { user: ClientProfile_bio$key }) {
  const data = useFragment(
    graphql`
      fragment ClientProfile_bio on User {
        name
        bio
      }
    `,
    props.user,
  );
  return (
    <p>
      Bio of {data.name}: {data.bio}
    </p>
  );
}

function Name(props: { user: ClientProfile_name$key }) {
  const data = useFragment(
    graphql`
      fragment ClientProfile_name on User {
        name
        ...ClientProfile_bio @defer(label: "bio")
      }
    `,
    props.user,
  );
  return (
    <div>
      <p>Name: {data.name}</p>
      <Suspense fallback={<p>Loading bio...</p>}>
        <Bio user={data} />
      </Suspense>
    </div>
  );
}

function Profile() {
  const data = useLazyLoadQuery<ClientProfileQuery>(
    graphql`
      query ClientProfileQuery {
        viewer {
          name
          panel: profilePanel(greeting: "Hi")
          ...ClientProfile_name @defer(label: "name")
        }
      }
    `,
    {},
  );
  const viewer = data.viewer;
  return (
    <section>
      {viewer?.panel}
      {viewer != null ? (
        <Suspense fallback={<p>Loading name...</p>}>
          <Name user={viewer} />
        </Suspense>
      ) : null}
    </section>
  );
}

export default function ClientProfile() {
  return (
    <Suspense fallback={<p>Loading profile...</p>}>
      <Profile />
    </Suspense>
  );
}
```

## Steps

```steps
wait "Hi, Ada"
wait "Name: Ada"
wait "Loading bio..."
release "bio"
wait "Bio of Ada: Wrote the first program."
```
