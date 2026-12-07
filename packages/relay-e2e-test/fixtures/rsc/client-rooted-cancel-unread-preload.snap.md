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
<main><section><button>Preload</button><button>Dispose</button><p>Status: <!-- -->idle</p><div><p>Stored members: [<!-- -->]</p><ul></ul></div></section></main>
```

## HTML

```html
<main><section><button>Preload</button><button>Dispose</button><p>Status: <!-- -->disposed</p><div><p>Stored members: [<!-- -->1]</p><ul><li><span>Card: Ada</span></li></ul></div></section></main>
```
