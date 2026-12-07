## Type Errors

```
template/MemberCard.tsx(22,19): error TS2322: Type 'string | null | undefined' is not assignable to type 'string'.
  Type 'undefined' is not assignable to type 'string'.
```

## Server Console

```
ssr: POST /graphql TeamRosterQuery
```

## Network

```
GET / -> 200 text/html
POST /graphql TeamRosterQuery -> 200 text/x-component
POST /graphql TeamRosterReorderMutation -> 200 application/x-ndjson
POST /graphql TeamRosterQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/Counter.tsx
fixture:template/TeamRoster.tsx
fixture:template/__generated__/TeamRosterQuery.graphql.ts
fixture:template/__generated__/TeamRosterReorderMutation.graphql.ts
```

## SSR HTML

```html
<main><section><button>Reorder</button><p>Reordered: <!-- -->false</p><button>Refetch</button><!--$--><div><p>Order: <!-- -->ada,grace,linus</p><ul><li><button>Ada<!-- -->: <!-- -->0</button></li><li><button>Grace<!-- -->: <!-- -->0</button></li><li><button>Linus<!-- -->: <!-- -->0</button></li></ul></div><!--/$--></section></main>
```

## HTML

```html
<main><section><button>Reorder</button><p>Reordered: <!-- -->true</p><button>Refetch</button><!--$--><div><p>Order: <!-- -->grace,ada,linus</p><ul><li><button>Grace<!-- -->: <!-- -->1</button></li><li><button>Ada<!-- -->: <!-- -->0</button></li><li><button>Linus<!-- -->: <!-- -->0</button></li></ul></div><!--/$--></section></main>
```
