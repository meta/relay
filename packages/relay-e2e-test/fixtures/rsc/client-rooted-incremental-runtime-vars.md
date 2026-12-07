# Client-Rooted Query Streams RSC Fields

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
 * @relayField User.memberCard(prefix: String!): RelayRscValue
 * @rootFragment MemberCard_user
 */
const memberCardFragment = graphql`
  fragment MemberCard_user on User @server {
    name
  }
`;

export function MemberCard(props: {
  user: MemberCard_user$key;
  args: { prefix: string };
}): ReactNode {
  const user = useServerFragment(memberCardFragment, props.user);
  return <span>{props.args.prefix}: {user.name}</span>;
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

import { Suspense } from "react";
import { useFragment, useLazyLoadQuery } from "react-relay";
import { graphql } from "relay-runtime";
import type { TeamRosterQuery } from "./__generated__/TeamRosterQuery.graphql";
import type { TeamRoster_motto$key } from "./__generated__/TeamRoster_motto.graphql";
import type { TeamRoster_members$key } from "./__generated__/TeamRoster_members.graphql";

function Members(props: { team: TeamRoster_members$key }) {
  const team = useFragment(
    graphql`
      fragment TeamRoster_members on Team
      @argumentDefinitions(prefix: { type: "String!" }) {
        members @stream(initialCount: 1) {
          id
          card: memberCard(prefix: $prefix)
        }
      }
    `,
    props.team,
  );
  return (
    <ul>
      {team.members?.map((member) =>
        member == null ? null : <li key={member.id}>{member.card}</li>,
      )}
    </ul>
  );
}

function Motto(props: { team: TeamRoster_motto$key }) {
  const team = useFragment(
    graphql`
      fragment TeamRoster_motto on Team {
        motto
      }
    `,
    props.team,
  );
  return <p>Motto: {team.motto}</p>;
}

function Roster() {
  const data = useLazyLoadQuery<TeamRosterQuery>(
    graphql`
      query TeamRosterQuery($prefix: String!) {
        team {
          name
          ...TeamRoster_members @arguments(prefix: $prefix)
          ...TeamRoster_motto @defer
        }
      }
    `,
    { prefix: "Member" },
  );
  const team = data.team;
  if (team == null) {
    return null;
  }
  return (
    <section>
      <h1>{team.name}</h1>
      <Members team={team} />
      <Suspense fallback={<p>Loading motto...</p>}>
        <Motto team={team} />
      </Suspense>
    </section>
  );
}

export default function TeamRoster() {
  return (
    <Suspense fallback={<p>Loading team...</p>}>
      <Roster />
    </Suspense>
  );
}
```

## Steps

```steps
wait "Member: Ada"
absent "Member: Grace"
wait "Loading motto..."
release "members"
wait "Member: Grace"
wait "Member: Linus"
release "motto"
wait "Motto: Compute everything."
```
