## Type Errors

```
template/ClientProfile.tsx(38,10): error TS2604: JSX element type 'MatchContainer' does not have any construct or call signatures.
template/ClientProfile.tsx(38,10): error TS2786: 'MatchContainer' cannot be used as a JSX component.
  Its type 'typeof import("<react-relay>/relay-hooks/MatchContainer")' is not a valid JSX element type.
```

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
fixture:template/__generated__/MarkdownRendererView_name$normalization.graphql.ts
fixture:template/__generated__/MarkdownRendererView_name.graphql.ts
```

## SSR HTML

```html
<main></main>
```

## HTML

```html
<main><section><h1>Ada</h1><p>Panel for Ada</p><div>Markdown: **Hello**</div></section></main>
```
