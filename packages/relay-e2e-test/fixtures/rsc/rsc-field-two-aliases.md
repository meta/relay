# one RSC field at two aliases, rendered as siblings

Two aliases with the same arguments are one value, but each element key
names where it was read, so the two render as siblings without a duplicate
key.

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

/** @gqlType */
type User = {
  /** @gqlField */
  id: ID;
  /** @gqlField */
  name: string;
  /** @gqlField */
  email: string;
};

/** @gqlQueryField */
export function viewer(): User {
  return { id: "4", name: "Ada", email: "ada-private@example.com" };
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
const panelFragment = graphql`
  fragment ProfilePanel_user on User @server {
    name
    email
  }
`;

export function ProfilePanel(props: {
  user: ProfilePanel_user$key;
  args: { greeting: string };
}): ReactNode {
  const user = useServerFragment(panelFragment, props.user);
  return (
    <h2>
      {props.args.greeting}, {user.name} ({user.email?.length})
    </h2>
  );
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        viewer {
          first: profilePanel(greeting: "Hi")
          second: profilePanel(greeting: "Hi")
        }
      }
    `,
    {},
  );
  return (
    <main>
      {[data.viewer?.first, data.viewer?.second]}
    </main>
  );
}
```

## Steps

```steps
wait "Hi, Ada (23)"
```
