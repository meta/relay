# Disposing an unread client-rooted RSC preload cancels it end to end

A route preloads a client-rooted RSC query (`loadQuery`) that `@stream`s a list
whose items select a `RelayRscValue` field. No `usePreloadedQuery` reader ever
mounts; another component reads the same query from the Store only
(`store-only`, no network subscriber). The preload is disposed while the stream
is pending. What happens to the request, and what the Store-only reader keeps.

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

Members after the first wait for the `members` gate; the motto waits for the
`motto` gate.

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
      new User("2", "Grace", "members"),
      new User("3", "Linus", "members"),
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

import { useRef, useState } from "react";
import { loadQuery, useLazyLoadQuery, useRelayEnvironment } from "react-relay";
import { graphql } from "relay-runtime";
import type { TeamRosterQuery as TeamRosterQueryType } from "./__generated__/TeamRosterQuery.graphql";

const TeamRosterQuery = graphql`
  query TeamRosterQuery {
    team {
      name
      members @stream(initialCount: 1) {
        id
        card: memberCard
      }
    }
  }
`;

function Stored() {
  const data = useLazyLoadQuery<TeamRosterQueryType>(TeamRosterQuery, {}, { fetchPolicy: "store-only" });
  const members = data.team?.members ?? [];
  return (
    <div>
      <p>Stored members: [{members.map((member) => member?.id).join(",")}]</p>
      <ul>
        {members.map((member) => (member == null ? null : <li key={member.id}>{member.card}</li>))}
      </ul>
    </div>
  );
}

export default function TeamRoster() {
  const environment = useRelayEnvironment();
  const reference = useRef<{ dispose: () => void } | null>(null);
  const [status, setStatus] = useState("idle");
  return (
    <section>
      <button
        onClick={() => {
          reference.current = loadQuery(environment, TeamRosterQuery, {});
          setStatus("preloaded");
        }}
      >
        Preload
      </button>
      <button
        onClick={() => {
          reference.current?.dispose();
          setStatus("disposed");
        }}
      >
        Dispose
      </button>
      <p>Status: {status}</p>
      <Stored />
    </section>
  );
}
```

## Steps

```steps
click button "Preload"
wait "Card: Ada"
wait "Stored members: [1]"
click button "Dispose"
wait "Status: disposed"
server-log "client-rooted operation aborted by the client (TeamRosterQuery)"
server-log "upstream unsubscribed before completion (TeamRosterQuery)"
release "members"
server-log "resolved Grace"
server-log "resolved Linus"
absent "Card: Grace"
wait "Stored members: [1]"
requests "POST /graphql" 1
```
