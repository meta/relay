## Network

```
GET / -> 200 text/html
GET /page ?view=list -> 200 text/x-component
```

## Browser Modules

```
fixture:template/FallbackProbe.tsx
fixture:template/PeopleList.tsx
fixture:template/__generated__/PeopleList_query.graphql.ts
```

## SSR HTML

```html
<main><p>Home</p></main>
```

## HTML

```html
<main><p>Fallbacks after mount: 0</p><ul><li><span>Person: P1</span></li><li><span>Person: P2</span></li><li><span>Person: P3</span></li><li><span>Person: P4</span></li><li><span>Person: P5</span></li><li><span>Person: P6</span></li></ul></main>
```
