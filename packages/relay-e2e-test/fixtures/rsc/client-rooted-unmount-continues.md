# Unmounting a client-rooted RSC query reader mid-stream does not cancel it

A client-rooted RSC query `@stream`s a list whose items each select a
`RelayRscValue` field, and `@defer`s a fragment. The host projects each
incremental payload as it arrives and writes each one into the same Flight
response, so every streamed item reaches the browser with its server-rendered
field already bound, and the deferred fragment reveals separately. One
request, several waves.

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

Members after the first wait for their own gates, so they resolve in the
same order on every graphql version; the motto waits for the `motto` gate.

```ts title="server.ts"
import { ID, Int } from "grats";
import { waitForGate } from "../RelayRscHost";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlDirective on FIELD */
export function stream(args: {
  label?: string | null;
  initialCount: Int;
  if?: boolean | null;
}) {}

/** @gqlType */
class User {
  constructor(
    /** @gqlField */
    public id: ID,
    private memberName: string,
    private gate: string | null,
  ) {}

  /** @gqlField */
  async name(): Promise<string> {
    if (this.gate != null) {
      await waitForGate(this.gate);
      console.log(`resolved ${this.memberName}`);
    }
    return this.memberName;
  }
}

/** @gqlType */
class Team {
  /** @gqlField */
  id: ID = "team";
  /** @gqlField */
  name: string = "Engines";
  /** @gqlField */
  members(): User[] {
    return [
      new User("1", "Ada", null),
      new User("2", "Grace", "grace"),
      new User("3", "Linus", "linus"),
    ];
  }
  /** @gqlField */
  async motto(): Promise<string> {
    await waitForGate("motto");
    return "Compute everything.";
  }
}

/** @gqlQueryField */
export function team(): Team {
  return new Team();
}
```

## Member Card

```tsx title="MemberCard.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { MemberCard_user$key } from "./__generated__/MemberCard_user.graphql";

/**
 * @relayField User.memberCard: RelayRscValue
 * @rootFragment MemberCard_user
 */
const memberCardFragment = graphql`
  fragment MemberCard_user on User @server {
    name
  }
`;

export function MemberCard(props: {
  user: MemberCard_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(memberCardFragment, props.user);
  return <span>Card: {user.name}</span>;
}
```

## Page

```tsx title="Page.tsx"
import TeamRoster from "./TeamRoster";

export default function Page() {
  return (
    <main>
      <TeamRoster />
    </main>
  );
}
```

## Team Roster

```tsx title="TeamRoster.tsx"
"use client";

import { Suspense, useEffect, useState } from "react";
import { useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { TeamRosterQuery } from "./__generated__/TeamRosterQuery.graphql";

function Roster() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const data = useLazyLoadQuery<TeamRosterQuery>(
    graphql`
      query TeamRosterQuery {
        team {
          name
          members @stream(initialCount: 1) {
            id
            card: memberCard
          }
        }
      }
    `,
    {},
  );
  return (
    <>
      <ul>
        {data.team?.members?.map((member) =>
          member == null ? null : <li key={member.id}>{member.card}</li>,
        )}
      </ul>
      {hydrated ? <p>Roster hydrated</p> : null}
    </>
  );
}

export default function TeamRoster() {
  const [shown, setShown] = useState(true);
  return (
    <section>
      <button onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
      {shown ? (
        <Suspense fallback={<p>Loading team...</p>}>
          <Roster />
        </Suspense>
      ) : null}
    </section>
  );
}
```

## Steps

The roster is hidden once its boundary has hydrated, so the page does not
depend on hydration timing.

```steps
wait "Card: Ada"
wait "Roster hydrated"
absent "Card: Grace"
click button "Hide"
release "grace"
server-log "resolved Grace"
release "linus"
server-log "resolved Linus"
release "motto"
click button "Show"
wait "Card: Linus"
requests "POST /graphql" 1
```
