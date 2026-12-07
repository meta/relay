## Network

```
GET / -> 200 text/html
POST /graphql ClientProfileQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/ClientProfile.tsx
fixture:template/MarkdownRendererView.tsx
fixture:template/__generated__/ClientProfileQuery.graphql.ts
fixture:template/__generated__/MarkdownRendererView_name$handoffNormalization.graphql.ts
fixture:template/__generated__/MarkdownRendererView_name.graphql.ts
```

## SSR HTML

```html
<main></main>
```

## HTML

```html
<main><section><h1>Ada</h1><p>Panel for Ada</p><div>Markdown: **Hello** (4 words)<aside>Module panel for **Hello**, 27 chars</aside></div></section></main>
```
