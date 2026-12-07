# `@defer` inside an RSC root fragment

The root
fragment of `bioPanel` defers a server fragment. The field's value is
published with the first payload; its component suspends on the deferred read
alone, and renders once the deferred payload arrives.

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
    return "Prefers analytical engines.";
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User();
}
```

## Bio Panel

```tsx title="BioPanel.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { BioPanel_user$key } from "./__generated__/BioPanel_user.graphql";
import type { BioPanelDetails_user$key } from "./__generated__/BioPanelDetails_user.graphql";

const detailsFragment = graphql`
  fragment BioPanelDetails_user on User @server {
    bio
  }
`;

/**
 * @relayField User.bioPanel: RelayRscValue
 * @rootFragment BioPanel_user
 */
const panelFragment = graphql`
  fragment BioPanel_user on User @server {
    name
    ...BioPanelDetails_user @defer(label: "bio")
  }
`;

function Details(props: { user: BioPanelDetails_user$key }): ReactNode {
  const details = useServerFragment(detailsFragment, props.user);
  return <p>Bio: {details.bio}</p>;
}

export function BioPanel(props: { user: BioPanel_user$key }): ReactNode {
  const user = useServerFragment(panelFragment, props.user);
  return (
    <section>
      <h2>About {user.name}</h2>
      <Details user={user} />
    </section>
  );
}
```

## Page

```tsx title="Page.tsx"
import { Suspense } from "react";
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          name
          bio: bioPanel
        }
      }
    `,
    {},
  );
  return (
    <main>
      <h1>{data.viewer?.name}</h1>
      <Suspense fallback={<p>Loading bio...</p>}>{data.viewer?.bio}</Suspense>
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
wait "Loading bio..."
release "bio"
wait "Bio: Prefers analytical engines."
```
