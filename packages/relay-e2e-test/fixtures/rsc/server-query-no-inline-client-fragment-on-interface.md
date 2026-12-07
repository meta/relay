# Server Query Hands Off a `@no_inline` Client Fragment on an Interface

A `@server` query hands off a client fragment on the `Node` interface. With
`no_inline` enabled, the client fragment's normalization is a split operation
of its own, and the client normalizes the handed-off data with it alone. The
client's reader checks that the record's type implements `Node`; under
`@throwOnFieldError`, not knowing would throw.

## Relay Config

```json title="relay.config.json"
{
  "src": "./",
  "schema": "./schema.graphql",
  "language": "typescript",
  "featureFlags": {
    "enable_relay_rsc": true,
    "no_inline": { "kind": "enabled" }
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

/** @gqlInterface */
interface Node {
  /** @gqlField */
  id: ID;
}

/** @gqlType */
class User implements Node {
  __typename = "User" as const;
  /** @gqlField */
  id: ID = "4";
  /** @gqlField */
  name: string = "Ada";
}

/** @gqlQueryField */
export function node(args: { id: ID }): Node | null {
  return args.id === "4" ? new User() : null;
}
```

## Page

```tsx title="Page.tsx"
import { graphql } from "relay-runtime";
import { serverQuery } from "../RelayRscHost";
import NodeName from "./NodeName";
import type { PageQuery } from "./__generated__/PageQuery.graphql";

export default async function Page() {
  const data = await serverQuery<PageQuery>(
    graphql`
      query PageQuery @server {
        node(id: "4") {
          ...NodeName_node @alias(as: "client")
        }
      }
    `,
    {},
  );
  return <main>{data.node ? <NodeName node={data.node.client} /> : null}</main>;
}
```

## Node Name

```tsx title="NodeName.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { NodeName_node$key } from "./__generated__/NodeName_node.graphql";

export default function NodeName(props: { node: NodeName_node$key }) {
  const node = useFragment(
    graphql`
      fragment NodeName_node on Node @throwOnFieldError {
        ... on User {
          name
        }
      }
    `,
    props.node,
  );
  return <p>name: {node.name}</p>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "name: Ada"
```
