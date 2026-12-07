## Network

```
GET / -> 200 text/html
POST /graphql PeopleListPaginationQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/FallbackProbe.tsx
fixture:template/PeopleList.tsx
fixture:template/TornProbe.tsx
fixture:template/__generated__/PeopleListPaginationQuery.graphql.ts
fixture:template/__generated__/PeopleList_query.graphql.ts
```

## SSR HTML

```html
<main><p>Fallbacks after mount: 0</p><p>Torn commits: 0</p><!--$--><section><p>Edges: <!-- -->1</p><ul><li><span>Person: <!-- -->P1</span></li></ul></section><!--/$--></main>
```

## HTML

```html
<main><p>Fallbacks after mount: 0</p><p>Torn commits: 0</p><!--$--><section><p>Edges: <!-- -->5</p><ul><li><span>Person: <!-- -->P1</span></li><li><span>Person: P2</span></li><li><span>Person: P3</span></li><li><span>Person: P4</span></li><li><span>Person: P5</span></li></ul></section><!--/$--></main>
```
