# A failed `@defer` inside an RSC root fragment

A non-null field in a deferred fragment of `karmaPanel`'s root fragment
fails, which nulls the deferred payload. As in regular Relay, that fails the
request: the field's pending read rejects, and the error reaches the nearest
boundary. No Suspense boundary is between them, so the server-rendered HTML
has no error template (whose stack would name machine paths).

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

```ts title="server.ts"
import { ID, Int } from "grats";

/** @gqlDirective on FRAGMENT_SPREAD | INLINE_FRAGMENT */
export function defer(args: { label?: string | null; if?: boolean | null }) {}

/** @gqlType */
class User {
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
  /**
   * @gqlField
   * @killsParentOnException
   */
  async karma(): Promise<Int> {
    await new Promise(resolve => setTimeout(resolve, 10));
    throw new Error("Karma service unavailable");
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Karma Panel

```tsx title="KarmaPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { KarmaPanel_user$key } from "./__generated__/KarmaPanel_user.graphql";
import type { KarmaPanelDetails_user$key } from "./__generated__/KarmaPanelDetails_user.graphql";

const detailsFragment = graphql`
  fragment KarmaPanelDetails_user on User @server {
    karma
  }
`;

/**
 * @relayField User.karmaPanel: RelayRscValue
 * @rootFragment KarmaPanel_user
 */
const panelFragment = graphql`
  fragment KarmaPanel_user on User @server {
    name
    ...KarmaPanelDetails_user @defer(label: "karma")
  }
`;

function Details(props: { user: KarmaPanelDetails_user$key }): ReactNode {
  const details = useServerFragment(detailsFragment, props.user);
  return <p>Karma: {details.karma}</p>;
}

export function KarmaPanel(props: { user: KarmaPanel_user$key }): ReactNode {
  const user = useServerFragment(panelFragment, props.user);
  return (
    <section>
      <h2>Karma of {user.name}</h2>
      <Details user={user} />
    </section>
  );
}
```

## Boundary

```tsx title="Boundary.tsx"
"use client";

import { Component, type ReactNode } from "react";

export default class Boundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error != null) {
      return <p role="alert">Field failed: {this.state.error.message}</p>;
    }
    return this.props.children;
  }
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import Boundary from "./Boundary";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          name
          karma: karmaPanel
        }
      }
    `,
    {},
  );
  return (
    <main>
      <h1>{data.viewer?.name}</h1>
      <Boundary>{data.viewer?.karma}</Boundary>
    </main>
  );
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
wait "Field failed: Karma service unavailable"
```
