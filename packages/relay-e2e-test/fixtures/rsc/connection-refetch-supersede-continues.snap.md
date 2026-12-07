## Server Console

```
rsc: resolved refetch of 3
```

## Network

```
GET / -> 200 text/html
POST /graphql PeopleListPaginationQuery -> 200 application/x-ndjson
POST /graphql PeopleListPaginationQuery -> 200 application/x-ndjson
```

## Browser Modules

```
fixture:template/PeopleList.tsx
fixture:template/__generated__/PeopleListPaginationQuery.graphql.ts
fixture:template/__generated__/PeopleList_query.graphql.ts
```

## SSR HTML

```html
<main><section><ul><li><span>Person: <!-- -->Ada</span></li><li><span>Person: <!-- -->Grace</span></li></ul><button>Refetch 3</button><button>Refetch 1</button><p>Edges: <!-- -->2</p></section></main>
```

## HTML

```html
<main><section><ul><li><span>Person: <!-- -->Ada</span></li><li><span>Person: Grace</span></li><li><span>Person: Linus</span></li></ul><button>Refetch 3</button><button>Refetch 1</button><p>Edges: <!-- -->3</p></section></main>
```
