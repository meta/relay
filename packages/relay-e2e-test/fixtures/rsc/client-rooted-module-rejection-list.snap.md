## Server Console

```
rsc: FailingPanel failed to load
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
<main><div><section><h2>Card for Grace</h2><p>Panel unavailable: [{"path":["viewer","friends",0,"panel"]}]</p></section><section><h2>Card for Linus</h2><p>Panel unavailable: [{"path":["viewer","friends",1,"panel"]}]</p></section></div></main>
```
