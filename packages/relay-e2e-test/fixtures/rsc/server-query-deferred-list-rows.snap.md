## Network

```
GET / -> 200 text/html
```

## Browser Modules

```
fixture:template/RowDetail.tsx
fixture:template/RowList.tsx
fixture:template/__generated__/RowDetail_row.graphql.ts
fixture:template/__generated__/RowList_viewer.graphql.ts
```

## SSR HTML

```html
<main><ul><li><span>First</span><!--$--><span>Detail: <!-- -->First detail</span><!--/$--></li><li><span>Second</span><!--$?--><template id="B:0"></template><span>Loading <!-- -->Second<!-- --> detail</span><!--/$--></li></ul></main>
```

## HTML

```html
<main><ul><li><span>First</span><!--$--><span>Detail: <!-- -->First detail</span><!--/$--></li><li><span>Second</span><!--$--><span>Detail: <!-- -->Second detail</span><!--/$--></li></ul></main>
```
