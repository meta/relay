## Type Errors

```
template/MemberCard.tsx(27,20): error TS2322: Type 'string | null | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.
```

## Console

```
 Server  card rendered for Ada
 Server  card rendered for Grace
 Server  card rendered for Linus
```

## Server Console

```
rsc: resolved Grace
rsc: resolved Linus
rsc: card rendered for Ada
rsc: card rendered for Grace
rsc: card rendered for Linus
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
<main><section><button>Load</button><button>Cancel</button><p>Status: <!-- -->complete</p><div><p>Stored members: [<!-- -->1,2,3]</p><ul><li><span>Card: Ada</span></li><li><span>Card: Grace</span></li><li><span>Card: Linus</span></li></ul></div></section></main>
```
