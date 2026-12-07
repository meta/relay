# Cancelling a client-rooted query while an already-published RSC element is still streaming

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
import { useServerFragment, waitForGate } from "../RelayRscHost";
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

async function CardBody(props: { name: string }) {
  await waitForGate("card");
  return <span>Card: {props.name}</span>;
}

export function MemberCard(props: {
  user: MemberCard_user$key;
  args: Record<never, never>;
}): ReactNode {
  const user = useServerFragment(memberCardFragment, props.user);
  return <CardBody name={user.name} />;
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

import { Component, Suspense, useRef, useState, type ReactNode } from "react";

class CardBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error != null ? <span>Card failed: {this.state.error.message}</span> : this.props.children;
  }
}
import { fetchQuery, useLazyLoadQuery, useRelayEnvironment } from "react-relay";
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
        {members.map((member) =>
          member == null ? null : (
            <li key={member.id}>
              <CardBoundary>
                <Suspense fallback={<span>Loading card...</span>}>{member.card}</Suspense>
              </CardBoundary>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

export default function TeamRoster() {
  const environment = useRelayEnvironment();
  const subscription = useRef<{ unsubscribe: () => void } | null>(null);
  const [status, setStatus] = useState("idle");
  return (
    <section>
      <button
        onClick={() => {
          setStatus("loading");
          subscription.current = fetchQuery(environment, TeamRosterQuery, {}).subscribe({
            complete: () => setStatus("complete"),
            error: () => setStatus("error"),
          });
        }}
      >
        Load
      </button>
      <button
        onClick={() => {
          subscription.current?.unsubscribe();
          setStatus("cancelled");
        }}
      >
        Cancel
      </button>
      <p>Status: {status}</p>
      <Stored />
    </section>
  );
}
```

## Steps

```steps
click button "Load"
wait "Stored members: [1]"
wait "Loading card..."
click button "Cancel"
wait "Status: cancelled"
server-log "client-rooted operation aborted by the client (TeamRosterQuery)"
server-log "upstream unsubscribed before completion (TeamRosterQuery)"
release "card"
release "members"
server-log "resolved Grace"
server-log "resolved Linus"
wait "Card failed"
```
