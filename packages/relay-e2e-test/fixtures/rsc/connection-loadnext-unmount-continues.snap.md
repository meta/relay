## Server Console

```
rsc: resolved page 2
```

## Network

```
GET / -> 200 text/html
POST /graphql PeopleListPaginationQuery -> 200 application/x-ndjson
```

## Browser Modules

```
fixture:template/PeopleList.tsx
fixture:template/Toggle.tsx
fixture:template/__generated__/PeopleListPaginationQuery.graphql.ts
fixture:template/__generated__/PeopleList_query.graphql.ts
```

## SSR HTML

```html
<main><div><button>Hide</button><button>Show</button><section><ul><li><span>Person: <!-- -->Ada</span></li><li><span>Person: <!-- -->Grace</span></li></ul><button>Load more</button></section></div></main>
```

## HTML

```html
<main><div><button>Hide</button><button>Show</button><section><ul><li><span>Person: Ada</span></li><li><span>Person: Grace</span></li><li><span>Person: Linus</span></li><li><span>Person: Barbara</span></li></ul><p>End of list</p></section></div></main>
```
