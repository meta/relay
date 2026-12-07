## Type Errors

```
template/MemberCard.tsx(26,20): error TS2322: Type 'string | null | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.
```

## Console

```
error: Error: aborted

The above error occurred in the <CardBody> component.

React will try to recreate this component tree from scratch using the error boundary you provided, CardBoundary.

```

## Server Console

```
rsc: client-rooted operation aborted by the client (TeamRosterQuery)
rsc: upstream unsubscribed before completion (TeamRosterQuery)
rsc: resolved Grace
rsc: resolved Linus
```

## Network

```
GET / -> 200 text/html
POST /graphql TeamRosterQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/TeamRoster.tsx
fixture:template/__generated__/TeamRosterQuery.graphql.ts
```

## SSR HTML

```html
<main><section><button>Load</button><button>Cancel</button><p>Status: <!-- -->idle</p><div><p>Stored members: [<!-- -->]</p><ul></ul></div></section></main>
```

## HTML

```html
<main><section><button>Load</button><button>Cancel</button><p>Status: <!-- -->cancelled</p><div><p>Stored members: [<!-- -->1]</p><ul><li><span>Card failed: aborted</span></li></ul></div></section></main>
```
