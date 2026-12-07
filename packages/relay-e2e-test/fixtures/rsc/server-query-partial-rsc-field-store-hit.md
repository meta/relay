# A Server Query Reads an RSC Field an Earlier Query Wrote

The page's `@server` query reads the RSC field `profileCard` on the viewer.
A nested Server Component's `@server` query reads the same RSC field, at the
same coordinate, and spreads a `@server` fragment whose field waits for a
gate. The request's Store has the nested query's own data, the RSC field's
value included, so the nested query resolves before its own response arrives,
and renders the card from the Store; only the spread fragment suspends.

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

`notes` waits for the `notes` gate.

```ts title="server.ts"
import { ID } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
  /** @gqlField */
  async notes(): Promise<string> {
    await waitForGate("notes");
    console.log("notes resolved");
    return "Prefers analytical engines.";
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Profile Card

```tsx title="ProfileCard.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { ProfileCard_user$key } from "./__generated__/ProfileCard_user.graphql";

/**
 * @relayField User.profileCard: RelayRscValue
 * @rootFragment ProfileCard_user
 */
const profileCardFragment = graphql`
  fragment ProfileCard_user on User @server {
    name
  }
`;

export function ProfileCard(props: {
  user: ProfileCard_user$key;
  args: Record<string, never>;
}): ReactNode {
  const user = useServerFragment(profileCardFragment, props.user);
  return <p>Card for {user.name}</p>;
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Profile from "./Profile";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          name
          card: profileCard
        }
      }
    `,
    {},
  );
  return (
    <main>
      <h1>{data.viewer?.name}</h1>
      {data.viewer?.card}
      <Suspense fallback={<p>Loading profile...</p>}>
        <Profile />
      </Suspense>
    </main>
  );
}
```

## Profile

```tsx title="Profile.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Notes from "./Notes";
import type { ProfileQuery } from "./__generated__/ProfileQuery.graphql";

export default async function Profile() {
  const data = await serverQuery<ProfileQuery>(
    graphql`
      query ProfileQuery @server {
        viewer {
          card: profileCard
          ...Notes_user
        }
      }
    `,
    {},
  );
  console.log("Profile rendered");
  const viewer = data.viewer;
  if (viewer == null) {
    return <p>No viewer</p>;
  }
  return (
    <section>
      <h2>Profile</h2>
      {viewer.card}
      <Suspense fallback={<p>Loading notes...</p>}>
        <Notes user={viewer} />
      </Suspense>
    </section>
  );
}
```

## Notes

```tsx title="Notes.tsx"
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { Notes_user$key } from "./__generated__/Notes_user.graphql";

const notesFragment = graphql`
  fragment Notes_user on User @server {
    notes
  }
`;

export default function Notes(props: { user: Notes_user$key }) {
  const user = useServerFragment(notesFragment, props.user);
  return <p>Notes: {user.notes}</p>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "Ada"
count "Card for Ada" 2
wait "Loading notes..."
server-log "Profile rendered"
release "notes"
wait "Notes: Prefers analytical engines."
count "Card for Ada" 2
```
