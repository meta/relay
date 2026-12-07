## Console

```
error: Error: RSC operation rejected (400): unknown RSC operation 0000stale0000 (ClientProfileQuery)

The above error occurred in the <Profile> component.

React will try to recreate this component tree from scratch using the error boundary you provided, QueryBoundary.

```

## Network

```
GET / -> 200 text/html
POST /graphql ClientProfileQuery -> 400 text/plain
```

## Browser Modules

```
fixture:template/ClientProfile.tsx
fixture:template/ShowPanel.relayprovider.ts
fixture:template/__generated__/ClientProfileQuery.graphql.ts
fixture:template/__generated__/ClientProfile_user.graphql.ts
```

## SSR HTML

```html
<main></main>
```

## HTML

```html
<main><p>Query failed: RSC operation rejected (400): unknown RSC operation 0000stale0000 (ClientProfileQuery)</p></main>
```
