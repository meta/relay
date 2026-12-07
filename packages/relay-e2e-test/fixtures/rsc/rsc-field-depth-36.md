# depth-36 S→C→S nesting

Level i is
the RSC field `l<i>`, whose root fragment hands the next user to the client
fragment `C<i>_user`, which selects the RSC field `l<i+1>`: 36 server levels
and 35 client levels, all data present.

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

/** @gqlType */
class User {
  constructor(public depth: number) {}
  /** @gqlField */
  id(): ID {
    return "u" + this.depth;
  }
  /** @gqlField */
  name(): string {
    return "User" + this.depth;
  }
  /** @gqlField */
  next(): User {
    return new User(this.depth + 1);
  }
}

/** @gqlQueryField */
export function viewer(): User {
  return new User(0);
}
```

## L0

```tsx title="L0.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C0 from "./C0";
import type { L0_user$key } from "./__generated__/L0_user.graphql";

/**
 * @relayField User.l0: RelayRscValue
 * @rootFragment L0_user
 */
const fragment = graphql`
  fragment L0_user on User @server {
    name
    next {
      ...C0_user @alias(as: "card")
    }
  }
`;

export function L0(props: { user: L0_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C0 user={user.next!.card} /></section>;
}
```

## C0

```tsx title="C0.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C0_user$key } from "./__generated__/C0_user.graphql";

export default function C0(props: { user: C0_user$key }) {
  const user = useFragment(
    graphql`
      fragment C0_user on User {
        name
        l1
      }
    `,
    props.user,
  );
  return <div>{user.l1}</div>;
}
```

## L1

```tsx title="L1.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C1 from "./C1";
import type { L1_user$key } from "./__generated__/L1_user.graphql";

/**
 * @relayField User.l1: RelayRscValue
 * @rootFragment L1_user
 */
const fragment = graphql`
  fragment L1_user on User @server {
    name
    next {
      ...C1_user @alias(as: "card")
    }
  }
`;

export function L1(props: { user: L1_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C1 user={user.next!.card} /></section>;
}
```

## C1

```tsx title="C1.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C1_user$key } from "./__generated__/C1_user.graphql";

export default function C1(props: { user: C1_user$key }) {
  const user = useFragment(
    graphql`
      fragment C1_user on User {
        name
        l2
      }
    `,
    props.user,
  );
  return <div>{user.l2}</div>;
}
```

## L2

```tsx title="L2.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C2 from "./C2";
import type { L2_user$key } from "./__generated__/L2_user.graphql";

/**
 * @relayField User.l2: RelayRscValue
 * @rootFragment L2_user
 */
const fragment = graphql`
  fragment L2_user on User @server {
    name
    next {
      ...C2_user @alias(as: "card")
    }
  }
`;

export function L2(props: { user: L2_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C2 user={user.next!.card} /></section>;
}
```

## C2

```tsx title="C2.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C2_user$key } from "./__generated__/C2_user.graphql";

export default function C2(props: { user: C2_user$key }) {
  const user = useFragment(
    graphql`
      fragment C2_user on User {
        name
        l3
      }
    `,
    props.user,
  );
  return <div>{user.l3}</div>;
}
```

## L3

```tsx title="L3.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C3 from "./C3";
import type { L3_user$key } from "./__generated__/L3_user.graphql";

/**
 * @relayField User.l3: RelayRscValue
 * @rootFragment L3_user
 */
const fragment = graphql`
  fragment L3_user on User @server {
    name
    next {
      ...C3_user @alias(as: "card")
    }
  }
`;

export function L3(props: { user: L3_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C3 user={user.next!.card} /></section>;
}
```

## C3

```tsx title="C3.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C3_user$key } from "./__generated__/C3_user.graphql";

export default function C3(props: { user: C3_user$key }) {
  const user = useFragment(
    graphql`
      fragment C3_user on User {
        name
        l4
      }
    `,
    props.user,
  );
  return <div>{user.l4}</div>;
}
```

## L4

```tsx title="L4.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C4 from "./C4";
import type { L4_user$key } from "./__generated__/L4_user.graphql";

/**
 * @relayField User.l4: RelayRscValue
 * @rootFragment L4_user
 */
const fragment = graphql`
  fragment L4_user on User @server {
    name
    next {
      ...C4_user @alias(as: "card")
    }
  }
`;

export function L4(props: { user: L4_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C4 user={user.next!.card} /></section>;
}
```

## C4

```tsx title="C4.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C4_user$key } from "./__generated__/C4_user.graphql";

export default function C4(props: { user: C4_user$key }) {
  const user = useFragment(
    graphql`
      fragment C4_user on User {
        name
        l5
      }
    `,
    props.user,
  );
  return <div>{user.l5}</div>;
}
```

## L5

```tsx title="L5.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C5 from "./C5";
import type { L5_user$key } from "./__generated__/L5_user.graphql";

/**
 * @relayField User.l5: RelayRscValue
 * @rootFragment L5_user
 */
const fragment = graphql`
  fragment L5_user on User @server {
    name
    next {
      ...C5_user @alias(as: "card")
    }
  }
`;

export function L5(props: { user: L5_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C5 user={user.next!.card} /></section>;
}
```

## C5

```tsx title="C5.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C5_user$key } from "./__generated__/C5_user.graphql";

export default function C5(props: { user: C5_user$key }) {
  const user = useFragment(
    graphql`
      fragment C5_user on User {
        name
        l6
      }
    `,
    props.user,
  );
  return <div>{user.l6}</div>;
}
```

## L6

```tsx title="L6.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C6 from "./C6";
import type { L6_user$key } from "./__generated__/L6_user.graphql";

/**
 * @relayField User.l6: RelayRscValue
 * @rootFragment L6_user
 */
const fragment = graphql`
  fragment L6_user on User @server {
    name
    next {
      ...C6_user @alias(as: "card")
    }
  }
`;

export function L6(props: { user: L6_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C6 user={user.next!.card} /></section>;
}
```

## C6

```tsx title="C6.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C6_user$key } from "./__generated__/C6_user.graphql";

export default function C6(props: { user: C6_user$key }) {
  const user = useFragment(
    graphql`
      fragment C6_user on User {
        name
        l7
      }
    `,
    props.user,
  );
  return <div>{user.l7}</div>;
}
```

## L7

```tsx title="L7.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C7 from "./C7";
import type { L7_user$key } from "./__generated__/L7_user.graphql";

/**
 * @relayField User.l7: RelayRscValue
 * @rootFragment L7_user
 */
const fragment = graphql`
  fragment L7_user on User @server {
    name
    next {
      ...C7_user @alias(as: "card")
    }
  }
`;

export function L7(props: { user: L7_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C7 user={user.next!.card} /></section>;
}
```

## C7

```tsx title="C7.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C7_user$key } from "./__generated__/C7_user.graphql";

export default function C7(props: { user: C7_user$key }) {
  const user = useFragment(
    graphql`
      fragment C7_user on User {
        name
        l8
      }
    `,
    props.user,
  );
  return <div>{user.l8}</div>;
}
```

## L8

```tsx title="L8.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C8 from "./C8";
import type { L8_user$key } from "./__generated__/L8_user.graphql";

/**
 * @relayField User.l8: RelayRscValue
 * @rootFragment L8_user
 */
const fragment = graphql`
  fragment L8_user on User @server {
    name
    next {
      ...C8_user @alias(as: "card")
    }
  }
`;

export function L8(props: { user: L8_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C8 user={user.next!.card} /></section>;
}
```

## C8

```tsx title="C8.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C8_user$key } from "./__generated__/C8_user.graphql";

export default function C8(props: { user: C8_user$key }) {
  const user = useFragment(
    graphql`
      fragment C8_user on User {
        name
        l9
      }
    `,
    props.user,
  );
  return <div>{user.l9}</div>;
}
```

## L9

```tsx title="L9.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C9 from "./C9";
import type { L9_user$key } from "./__generated__/L9_user.graphql";

/**
 * @relayField User.l9: RelayRscValue
 * @rootFragment L9_user
 */
const fragment = graphql`
  fragment L9_user on User @server {
    name
    next {
      ...C9_user @alias(as: "card")
    }
  }
`;

export function L9(props: { user: L9_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C9 user={user.next!.card} /></section>;
}
```

## C9

```tsx title="C9.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C9_user$key } from "./__generated__/C9_user.graphql";

export default function C9(props: { user: C9_user$key }) {
  const user = useFragment(
    graphql`
      fragment C9_user on User {
        name
        l10
      }
    `,
    props.user,
  );
  return <div>{user.l10}</div>;
}
```

## L10

```tsx title="L10.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C10 from "./C10";
import type { L10_user$key } from "./__generated__/L10_user.graphql";

/**
 * @relayField User.l10: RelayRscValue
 * @rootFragment L10_user
 */
const fragment = graphql`
  fragment L10_user on User @server {
    name
    next {
      ...C10_user @alias(as: "card")
    }
  }
`;

export function L10(props: { user: L10_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C10 user={user.next!.card} /></section>;
}
```

## C10

```tsx title="C10.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C10_user$key } from "./__generated__/C10_user.graphql";

export default function C10(props: { user: C10_user$key }) {
  const user = useFragment(
    graphql`
      fragment C10_user on User {
        name
        l11
      }
    `,
    props.user,
  );
  return <div>{user.l11}</div>;
}
```

## L11

```tsx title="L11.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C11 from "./C11";
import type { L11_user$key } from "./__generated__/L11_user.graphql";

/**
 * @relayField User.l11: RelayRscValue
 * @rootFragment L11_user
 */
const fragment = graphql`
  fragment L11_user on User @server {
    name
    next {
      ...C11_user @alias(as: "card")
    }
  }
`;

export function L11(props: { user: L11_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C11 user={user.next!.card} /></section>;
}
```

## C11

```tsx title="C11.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C11_user$key } from "./__generated__/C11_user.graphql";

export default function C11(props: { user: C11_user$key }) {
  const user = useFragment(
    graphql`
      fragment C11_user on User {
        name
        l12
      }
    `,
    props.user,
  );
  return <div>{user.l12}</div>;
}
```

## L12

```tsx title="L12.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C12 from "./C12";
import type { L12_user$key } from "./__generated__/L12_user.graphql";

/**
 * @relayField User.l12: RelayRscValue
 * @rootFragment L12_user
 */
const fragment = graphql`
  fragment L12_user on User @server {
    name
    next {
      ...C12_user @alias(as: "card")
    }
  }
`;

export function L12(props: { user: L12_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C12 user={user.next!.card} /></section>;
}
```

## C12

```tsx title="C12.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C12_user$key } from "./__generated__/C12_user.graphql";

export default function C12(props: { user: C12_user$key }) {
  const user = useFragment(
    graphql`
      fragment C12_user on User {
        name
        l13
      }
    `,
    props.user,
  );
  return <div>{user.l13}</div>;
}
```

## L13

```tsx title="L13.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C13 from "./C13";
import type { L13_user$key } from "./__generated__/L13_user.graphql";

/**
 * @relayField User.l13: RelayRscValue
 * @rootFragment L13_user
 */
const fragment = graphql`
  fragment L13_user on User @server {
    name
    next {
      ...C13_user @alias(as: "card")
    }
  }
`;

export function L13(props: { user: L13_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C13 user={user.next!.card} /></section>;
}
```

## C13

```tsx title="C13.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C13_user$key } from "./__generated__/C13_user.graphql";

export default function C13(props: { user: C13_user$key }) {
  const user = useFragment(
    graphql`
      fragment C13_user on User {
        name
        l14
      }
    `,
    props.user,
  );
  return <div>{user.l14}</div>;
}
```

## L14

```tsx title="L14.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C14 from "./C14";
import type { L14_user$key } from "./__generated__/L14_user.graphql";

/**
 * @relayField User.l14: RelayRscValue
 * @rootFragment L14_user
 */
const fragment = graphql`
  fragment L14_user on User @server {
    name
    next {
      ...C14_user @alias(as: "card")
    }
  }
`;

export function L14(props: { user: L14_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C14 user={user.next!.card} /></section>;
}
```

## C14

```tsx title="C14.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C14_user$key } from "./__generated__/C14_user.graphql";

export default function C14(props: { user: C14_user$key }) {
  const user = useFragment(
    graphql`
      fragment C14_user on User {
        name
        l15
      }
    `,
    props.user,
  );
  return <div>{user.l15}</div>;
}
```

## L15

```tsx title="L15.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C15 from "./C15";
import type { L15_user$key } from "./__generated__/L15_user.graphql";

/**
 * @relayField User.l15: RelayRscValue
 * @rootFragment L15_user
 */
const fragment = graphql`
  fragment L15_user on User @server {
    name
    next {
      ...C15_user @alias(as: "card")
    }
  }
`;

export function L15(props: { user: L15_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C15 user={user.next!.card} /></section>;
}
```

## C15

```tsx title="C15.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C15_user$key } from "./__generated__/C15_user.graphql";

export default function C15(props: { user: C15_user$key }) {
  const user = useFragment(
    graphql`
      fragment C15_user on User {
        name
        l16
      }
    `,
    props.user,
  );
  return <div>{user.l16}</div>;
}
```

## L16

```tsx title="L16.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C16 from "./C16";
import type { L16_user$key } from "./__generated__/L16_user.graphql";

/**
 * @relayField User.l16: RelayRscValue
 * @rootFragment L16_user
 */
const fragment = graphql`
  fragment L16_user on User @server {
    name
    next {
      ...C16_user @alias(as: "card")
    }
  }
`;

export function L16(props: { user: L16_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C16 user={user.next!.card} /></section>;
}
```

## C16

```tsx title="C16.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C16_user$key } from "./__generated__/C16_user.graphql";

export default function C16(props: { user: C16_user$key }) {
  const user = useFragment(
    graphql`
      fragment C16_user on User {
        name
        l17
      }
    `,
    props.user,
  );
  return <div>{user.l17}</div>;
}
```

## L17

```tsx title="L17.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C17 from "./C17";
import type { L17_user$key } from "./__generated__/L17_user.graphql";

/**
 * @relayField User.l17: RelayRscValue
 * @rootFragment L17_user
 */
const fragment = graphql`
  fragment L17_user on User @server {
    name
    next {
      ...C17_user @alias(as: "card")
    }
  }
`;

export function L17(props: { user: L17_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C17 user={user.next!.card} /></section>;
}
```

## C17

```tsx title="C17.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C17_user$key } from "./__generated__/C17_user.graphql";

export default function C17(props: { user: C17_user$key }) {
  const user = useFragment(
    graphql`
      fragment C17_user on User {
        name
        l18
      }
    `,
    props.user,
  );
  return <div>{user.l18}</div>;
}
```

## L18

```tsx title="L18.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C18 from "./C18";
import type { L18_user$key } from "./__generated__/L18_user.graphql";

/**
 * @relayField User.l18: RelayRscValue
 * @rootFragment L18_user
 */
const fragment = graphql`
  fragment L18_user on User @server {
    name
    next {
      ...C18_user @alias(as: "card")
    }
  }
`;

export function L18(props: { user: L18_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C18 user={user.next!.card} /></section>;
}
```

## C18

```tsx title="C18.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C18_user$key } from "./__generated__/C18_user.graphql";

export default function C18(props: { user: C18_user$key }) {
  const user = useFragment(
    graphql`
      fragment C18_user on User {
        name
        l19
      }
    `,
    props.user,
  );
  return <div>{user.l19}</div>;
}
```

## L19

```tsx title="L19.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C19 from "./C19";
import type { L19_user$key } from "./__generated__/L19_user.graphql";

/**
 * @relayField User.l19: RelayRscValue
 * @rootFragment L19_user
 */
const fragment = graphql`
  fragment L19_user on User @server {
    name
    next {
      ...C19_user @alias(as: "card")
    }
  }
`;

export function L19(props: { user: L19_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C19 user={user.next!.card} /></section>;
}
```

## C19

```tsx title="C19.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C19_user$key } from "./__generated__/C19_user.graphql";

export default function C19(props: { user: C19_user$key }) {
  const user = useFragment(
    graphql`
      fragment C19_user on User {
        name
        l20
      }
    `,
    props.user,
  );
  return <div>{user.l20}</div>;
}
```

## L20

```tsx title="L20.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C20 from "./C20";
import type { L20_user$key } from "./__generated__/L20_user.graphql";

/**
 * @relayField User.l20: RelayRscValue
 * @rootFragment L20_user
 */
const fragment = graphql`
  fragment L20_user on User @server {
    name
    next {
      ...C20_user @alias(as: "card")
    }
  }
`;

export function L20(props: { user: L20_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C20 user={user.next!.card} /></section>;
}
```

## C20

```tsx title="C20.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C20_user$key } from "./__generated__/C20_user.graphql";

export default function C20(props: { user: C20_user$key }) {
  const user = useFragment(
    graphql`
      fragment C20_user on User {
        name
        l21
      }
    `,
    props.user,
  );
  return <div>{user.l21}</div>;
}
```

## L21

```tsx title="L21.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C21 from "./C21";
import type { L21_user$key } from "./__generated__/L21_user.graphql";

/**
 * @relayField User.l21: RelayRscValue
 * @rootFragment L21_user
 */
const fragment = graphql`
  fragment L21_user on User @server {
    name
    next {
      ...C21_user @alias(as: "card")
    }
  }
`;

export function L21(props: { user: L21_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C21 user={user.next!.card} /></section>;
}
```

## C21

```tsx title="C21.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C21_user$key } from "./__generated__/C21_user.graphql";

export default function C21(props: { user: C21_user$key }) {
  const user = useFragment(
    graphql`
      fragment C21_user on User {
        name
        l22
      }
    `,
    props.user,
  );
  return <div>{user.l22}</div>;
}
```

## L22

```tsx title="L22.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C22 from "./C22";
import type { L22_user$key } from "./__generated__/L22_user.graphql";

/**
 * @relayField User.l22: RelayRscValue
 * @rootFragment L22_user
 */
const fragment = graphql`
  fragment L22_user on User @server {
    name
    next {
      ...C22_user @alias(as: "card")
    }
  }
`;

export function L22(props: { user: L22_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C22 user={user.next!.card} /></section>;
}
```

## C22

```tsx title="C22.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C22_user$key } from "./__generated__/C22_user.graphql";

export default function C22(props: { user: C22_user$key }) {
  const user = useFragment(
    graphql`
      fragment C22_user on User {
        name
        l23
      }
    `,
    props.user,
  );
  return <div>{user.l23}</div>;
}
```

## L23

```tsx title="L23.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C23 from "./C23";
import type { L23_user$key } from "./__generated__/L23_user.graphql";

/**
 * @relayField User.l23: RelayRscValue
 * @rootFragment L23_user
 */
const fragment = graphql`
  fragment L23_user on User @server {
    name
    next {
      ...C23_user @alias(as: "card")
    }
  }
`;

export function L23(props: { user: L23_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C23 user={user.next!.card} /></section>;
}
```

## C23

```tsx title="C23.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C23_user$key } from "./__generated__/C23_user.graphql";

export default function C23(props: { user: C23_user$key }) {
  const user = useFragment(
    graphql`
      fragment C23_user on User {
        name
        l24
      }
    `,
    props.user,
  );
  return <div>{user.l24}</div>;
}
```

## L24

```tsx title="L24.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C24 from "./C24";
import type { L24_user$key } from "./__generated__/L24_user.graphql";

/**
 * @relayField User.l24: RelayRscValue
 * @rootFragment L24_user
 */
const fragment = graphql`
  fragment L24_user on User @server {
    name
    next {
      ...C24_user @alias(as: "card")
    }
  }
`;

export function L24(props: { user: L24_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C24 user={user.next!.card} /></section>;
}
```

## C24

```tsx title="C24.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C24_user$key } from "./__generated__/C24_user.graphql";

export default function C24(props: { user: C24_user$key }) {
  const user = useFragment(
    graphql`
      fragment C24_user on User {
        name
        l25
      }
    `,
    props.user,
  );
  return <div>{user.l25}</div>;
}
```

## L25

```tsx title="L25.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C25 from "./C25";
import type { L25_user$key } from "./__generated__/L25_user.graphql";

/**
 * @relayField User.l25: RelayRscValue
 * @rootFragment L25_user
 */
const fragment = graphql`
  fragment L25_user on User @server {
    name
    next {
      ...C25_user @alias(as: "card")
    }
  }
`;

export function L25(props: { user: L25_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C25 user={user.next!.card} /></section>;
}
```

## C25

```tsx title="C25.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C25_user$key } from "./__generated__/C25_user.graphql";

export default function C25(props: { user: C25_user$key }) {
  const user = useFragment(
    graphql`
      fragment C25_user on User {
        name
        l26
      }
    `,
    props.user,
  );
  return <div>{user.l26}</div>;
}
```

## L26

```tsx title="L26.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C26 from "./C26";
import type { L26_user$key } from "./__generated__/L26_user.graphql";

/**
 * @relayField User.l26: RelayRscValue
 * @rootFragment L26_user
 */
const fragment = graphql`
  fragment L26_user on User @server {
    name
    next {
      ...C26_user @alias(as: "card")
    }
  }
`;

export function L26(props: { user: L26_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C26 user={user.next!.card} /></section>;
}
```

## C26

```tsx title="C26.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C26_user$key } from "./__generated__/C26_user.graphql";

export default function C26(props: { user: C26_user$key }) {
  const user = useFragment(
    graphql`
      fragment C26_user on User {
        name
        l27
      }
    `,
    props.user,
  );
  return <div>{user.l27}</div>;
}
```

## L27

```tsx title="L27.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C27 from "./C27";
import type { L27_user$key } from "./__generated__/L27_user.graphql";

/**
 * @relayField User.l27: RelayRscValue
 * @rootFragment L27_user
 */
const fragment = graphql`
  fragment L27_user on User @server {
    name
    next {
      ...C27_user @alias(as: "card")
    }
  }
`;

export function L27(props: { user: L27_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C27 user={user.next!.card} /></section>;
}
```

## C27

```tsx title="C27.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C27_user$key } from "./__generated__/C27_user.graphql";

export default function C27(props: { user: C27_user$key }) {
  const user = useFragment(
    graphql`
      fragment C27_user on User {
        name
        l28
      }
    `,
    props.user,
  );
  return <div>{user.l28}</div>;
}
```

## L28

```tsx title="L28.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C28 from "./C28";
import type { L28_user$key } from "./__generated__/L28_user.graphql";

/**
 * @relayField User.l28: RelayRscValue
 * @rootFragment L28_user
 */
const fragment = graphql`
  fragment L28_user on User @server {
    name
    next {
      ...C28_user @alias(as: "card")
    }
  }
`;

export function L28(props: { user: L28_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C28 user={user.next!.card} /></section>;
}
```

## C28

```tsx title="C28.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C28_user$key } from "./__generated__/C28_user.graphql";

export default function C28(props: { user: C28_user$key }) {
  const user = useFragment(
    graphql`
      fragment C28_user on User {
        name
        l29
      }
    `,
    props.user,
  );
  return <div>{user.l29}</div>;
}
```

## L29

```tsx title="L29.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C29 from "./C29";
import type { L29_user$key } from "./__generated__/L29_user.graphql";

/**
 * @relayField User.l29: RelayRscValue
 * @rootFragment L29_user
 */
const fragment = graphql`
  fragment L29_user on User @server {
    name
    next {
      ...C29_user @alias(as: "card")
    }
  }
`;

export function L29(props: { user: L29_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C29 user={user.next!.card} /></section>;
}
```

## C29

```tsx title="C29.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C29_user$key } from "./__generated__/C29_user.graphql";

export default function C29(props: { user: C29_user$key }) {
  const user = useFragment(
    graphql`
      fragment C29_user on User {
        name
        l30
      }
    `,
    props.user,
  );
  return <div>{user.l30}</div>;
}
```

## L30

```tsx title="L30.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C30 from "./C30";
import type { L30_user$key } from "./__generated__/L30_user.graphql";

/**
 * @relayField User.l30: RelayRscValue
 * @rootFragment L30_user
 */
const fragment = graphql`
  fragment L30_user on User @server {
    name
    next {
      ...C30_user @alias(as: "card")
    }
  }
`;

export function L30(props: { user: L30_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C30 user={user.next!.card} /></section>;
}
```

## C30

```tsx title="C30.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C30_user$key } from "./__generated__/C30_user.graphql";

export default function C30(props: { user: C30_user$key }) {
  const user = useFragment(
    graphql`
      fragment C30_user on User {
        name
        l31
      }
    `,
    props.user,
  );
  return <div>{user.l31}</div>;
}
```

## L31

```tsx title="L31.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C31 from "./C31";
import type { L31_user$key } from "./__generated__/L31_user.graphql";

/**
 * @relayField User.l31: RelayRscValue
 * @rootFragment L31_user
 */
const fragment = graphql`
  fragment L31_user on User @server {
    name
    next {
      ...C31_user @alias(as: "card")
    }
  }
`;

export function L31(props: { user: L31_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C31 user={user.next!.card} /></section>;
}
```

## C31

```tsx title="C31.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C31_user$key } from "./__generated__/C31_user.graphql";

export default function C31(props: { user: C31_user$key }) {
  const user = useFragment(
    graphql`
      fragment C31_user on User {
        name
        l32
      }
    `,
    props.user,
  );
  return <div>{user.l32}</div>;
}
```

## L32

```tsx title="L32.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C32 from "./C32";
import type { L32_user$key } from "./__generated__/L32_user.graphql";

/**
 * @relayField User.l32: RelayRscValue
 * @rootFragment L32_user
 */
const fragment = graphql`
  fragment L32_user on User @server {
    name
    next {
      ...C32_user @alias(as: "card")
    }
  }
`;

export function L32(props: { user: L32_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C32 user={user.next!.card} /></section>;
}
```

## C32

```tsx title="C32.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C32_user$key } from "./__generated__/C32_user.graphql";

export default function C32(props: { user: C32_user$key }) {
  const user = useFragment(
    graphql`
      fragment C32_user on User {
        name
        l33
      }
    `,
    props.user,
  );
  return <div>{user.l33}</div>;
}
```

## L33

```tsx title="L33.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C33 from "./C33";
import type { L33_user$key } from "./__generated__/L33_user.graphql";

/**
 * @relayField User.l33: RelayRscValue
 * @rootFragment L33_user
 */
const fragment = graphql`
  fragment L33_user on User @server {
    name
    next {
      ...C33_user @alias(as: "card")
    }
  }
`;

export function L33(props: { user: L33_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C33 user={user.next!.card} /></section>;
}
```

## C33

```tsx title="C33.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C33_user$key } from "./__generated__/C33_user.graphql";

export default function C33(props: { user: C33_user$key }) {
  const user = useFragment(
    graphql`
      fragment C33_user on User {
        name
        l34
      }
    `,
    props.user,
  );
  return <div>{user.l34}</div>;
}
```

## L34

```tsx title="L34.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import C34 from "./C34";
import type { L34_user$key } from "./__generated__/L34_user.graphql";

/**
 * @relayField User.l34: RelayRscValue
 * @rootFragment L34_user
 */
const fragment = graphql`
  fragment L34_user on User @server {
    name
    next {
      ...C34_user @alias(as: "card")
    }
  }
`;

export function L34(props: { user: L34_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><C34 user={user.next!.card} /></section>;
}
```

## C34

```tsx title="C34.tsx"
"use client";

import { useFragment } from "react-relay";
import { graphql } from "relay-runtime";
import type { C34_user$key } from "./__generated__/C34_user.graphql";

export default function C34(props: { user: C34_user$key }) {
  const user = useFragment(
    graphql`
      fragment C34_user on User {
        name
        l35
      }
    `,
    props.user,
  );
  return <div>{user.l35}</div>;
}
```

## L35

```tsx title="L35.tsx"
import type { ReactNode } from "react";
import { graphql } from "relay-runtime";
import { useServerFragment } from "../RelayRscHost";
import type { L35_user$key } from "./__generated__/L35_user.graphql";

/**
 * @relayField User.l35: RelayRscValue
 * @rootFragment L35_user
 */
const fragment = graphql`
  fragment L35_user on User @server {
    name
  }
`;

export function L35(props: { user: L35_user$key }): ReactNode {
  const user = useServerFragment(fragment, props.user);
  return <section><b>deepest: {user.name}</b></section>;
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
          l0
        }
      }
    `,
    {},
  );
  return <main>{data.viewer?.l0}</main>;
}
```

## Hosts

```hosts
nextjs
cometjs
```

## Steps

```steps
wait "deepest: User35"
outlined-rows 35
navigate "?again=1"
wait "deepest: User35"
outlined-rows 35
```
