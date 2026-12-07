## Server Console

```
ssr: POST /graphql CardQuery
```

## Network

```
GET / -> 200 text/html
POST /graphql CardQuery -> 200 text/x-component
POST /graphql RefreshButtonQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/Card.tsx
fixture:template/RefreshButton.tsx
fixture:template/__generated__/CardQuery.graphql.ts
fixture:template/__generated__/RefreshButtonQuery.graphql.ts
fixture:template/__generated__/RefreshButton_bundle.graphql.ts
```

## SSR HTML

```html
<main><!--$?--><template id="B:0"></template><p>Loading card...</p><!--/$--><div><button>Refresh</button></div></main>
```

## HTML

```html
<main><!--$--><section><p>Card, revision 5</p></section><!--/$--><div><button>Refresh</button><div><p>Client revision 5</p><aside>Bundle: <p>Card, revision 5</p></aside></div></div></main>
```
