## Console

```
error:  Server  Error: FailingPanel failed to load

The above error occurred in the <RelayRscField> component.

React will try to recreate this component tree from scratch using the error boundary you provided, Boundary.

```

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
<main><section><h2>Card for Ada</h2><p role="alert">Panel failed: FailingPanel failed to load</p></section></main>
```
