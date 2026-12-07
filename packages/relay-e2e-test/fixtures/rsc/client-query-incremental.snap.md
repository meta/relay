## Server Console

```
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
fixture:template/__generated__/TeamRoster_motto.graphql.ts
```

## SSR HTML

```html
<main><!--$?--><template id="B:0"></template><p>Loading team...</p><!--/$--></main>
```

## HTML

```html
<main><!--$--><section><h1>Engines</h1><ul><li><span>Card: <!-- -->Ada</span></li><li><span>Card: Grace</span></li><li><span>Card: Linus</span></li></ul><p>Motto: Compute everything.</p></section><!--/$--></main>
```
