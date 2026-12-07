## Console

```
updater ran
error:  Server  Error: FailingPanel failed to load

The above error occurred in the <RelayRscField> component.

React will try to recreate this component tree from scratch using the error boundary you provided, Boundary.

```

## Server Console

```
rsc: FailingPanel failed to load
ssr: POST /graphql ClientProfileQuery
```

## Network

```
GET / -> 200 text/html
POST /graphql ClientProfileQuery -> 200 text/x-component
POST /graphql ClientProfileRenameMutation -> 200 text/x-component
```

## Browser Modules

```
fixture:template/Boundary.tsx
fixture:template/ClientProfile.tsx
fixture:template/__generated__/ClientProfileQuery.graphql.ts
fixture:template/__generated__/ClientProfileRenameMutation.graphql.ts
```

## SSR HTML

```html
<main><!--$?--><template id="B:0"></template><p>Loading profile...</p><!--/$--></main>
```

## HTML

```html
<main><!--$--><section><p>Name: <!-- -->Grace</p><p>Primary: <span>Server says hello to <!-- -->Ada</span></p><p>Peer: <span>Server says hello to <!-- -->Ada</span></p><button>Rename</button><!--$--><!--/$--><p role="alert">Panel failed: FailingPanel failed to load</p><p>Profile hydrated</p></section><!--/$--></main>
```
