## Server Console

```
rsc: FailingPanel failed to load
```

## Network

```
GET / -> 200 text/html
POST /graphql ClientRootQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/Boundary.tsx
fixture:template/Card.tsx
fixture:template/ClientRoot.tsx
fixture:template/__generated__/Card_user.graphql.ts
fixture:template/__generated__/ClientRootQuery.graphql.ts
```

## SSR HTML

```html
<main></main>
```

## HTML

```html
<main><section><h2>Card for Ada</h2><p>Panel unavailable: [{"path":["viewer","panel"]}]</p></section></main>
```
