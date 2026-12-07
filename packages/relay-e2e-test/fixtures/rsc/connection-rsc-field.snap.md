## Network

```
GET / -> 200 text/html
POST /graphql PeopleListPaginationQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/PeopleList.tsx
fixture:template/__generated__/PeopleListPaginationQuery.graphql.ts
fixture:template/__generated__/PeopleList_query.graphql.ts
```

## SSR HTML

```html
<main><section><ul><li><span>Person: <!-- -->Ada</span></li><li><span>Person: <!-- -->Grace</span></li></ul><button>Load more</button></section></main>
```

## HTML

```html
<main><section><ul><li><span>Person: <!-- -->Ada</span></li><li><span>Person: <!-- -->Grace</span></li><li><span>Person: Linus</span></li><li><span>Person: Barbara</span></li></ul><p>End of list</p></section></main>
```
