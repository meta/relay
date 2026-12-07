## Network

```
GET / -> 200 text/html
```

## Browser Modules

```
fixture:template/ListRendererView.tsx
fixture:template/RendererCard.tsx
fixture:template/__generated__/ListRendererView_renderer$normalization.graphql.ts
fixture:template/__generated__/ListRendererView_renderer.graphql.ts
fixture:template/__generated__/RendererCard_viewer$moduleProviders.client.ts
fixture:template/__generated__/RendererCard_viewer.graphql.ts
```

## SSR HTML

```html
<main><section><!--$?--><template id="B:0"></template>Loading First renderer<!--/$--></section><button>Show again</button></main>
```

## HTML

```html
<main><section><!--$--><p>First<!-- --> items: <!-- -->A, B, C</p><!--/$--></section><section><p>Late items: A, B, C</p></section></main>
```
