## Server Console

```
rsc: resolved Grace
rsc: resolved Grace
rsc: resolved Linus
rsc: resolved Linus
ssr: POST /graphql TeamRosterQuery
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
<main><section><button>Hide</button><!--$?--><template id="B:0"></template><p>Loading team...</p><!--/$--></section></main>
```

## HTML

```html
<main><section><button>Hide</button><!--$--><!--/$--><ul><li><span>Card: Ada</span></li><li><span>Card: Grace</span></li><li><span>Card: Linus</span></li></ul><p>Roster hydrated</p></section></main>
```
