## Console

```
 Server  people(status: ACTIVE, first: 2, after: null)
 Server  people(status: ARCHIVED, first: 2, after: null)
 Server  people(status: ARCHIVED, first: 2, after: null)
 Server  people(status: ARCHIVED, first: 2, after: null)
```

## Server Console

```
rsc: people(status: ACTIVE, first: 2, after: null)
rsc: people(status: ARCHIVED, first: 2, after: null)
rsc: people(status: ACTIVE, first: 2, after: 1)
rsc: people(status: ARCHIVED, first: 2, after: 1)
rsc: people(status: ACTIVE, first: 2, after: null)
rsc: people(status: ARCHIVED, first: 2, after: null)
rsc: people(status: ARCHIVED, first: 2, after: null)
rsc: people(status: ARCHIVED, first: 2, after: 1)
```

## Network

```
GET / -> 200 text/html
POST /graphql PeopleListPaginationQuery -> 200 application/x-ndjson
POST /graphql PeopleListPaginationQuery -> 200 application/x-ndjson
POST /graphql PeopleListPaginationQuery -> 200 application/x-ndjson
GET /page ?status=ARCHIVED -> 200 text/x-component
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
<main><section><h2>Chosen<!-- -->: <!-- -->Ada (ACTIVE), Grace (ACTIVE)</h2><button>More <!-- -->Chosen</button><button>Refetch <!-- -->Chosen</button></section><section><h2>Archived<!-- -->: <!-- -->Old1 (ARCHIVED), Old2 (ARCHIVED)</h2><button>More <!-- -->Archived</button><button>Refetch <!-- -->Archived</button></section></main>
```

## HTML

```html
<main><section><h2>Chosen<!-- -->: <!-- -->Old1 (ARCHIVED), Old2 (ARCHIVED), Old3 (ARCHIVED)</h2><button>Refetch <!-- -->Chosen</button></section><section><h2>Archived<!-- -->: <!-- -->Old1 (ARCHIVED), Old2 (ARCHIVED), Old3 (ARCHIVED)</h2><button>Refetch <!-- -->Archived</button></section></main>
```
