## Console

```
updater receipt present: true
updater receipt present: true
```

## Server Console

```
rsc: renameViewer execution #1 (Grace)
rsc: renameViewer execution #2 (Grace)
ssr: POST /graphql ClientProfileQuery
```

## Network

```
GET / -> 200 text/html
POST /graphql ClientProfileQuery -> 200 text/x-component
POST /graphql ClientProfileRenameMutation -> 200 text/x-component
POST /graphql ClientProfileRenameMutation -> 200 text/x-component
```

## Browser Modules

```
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
<main><!--$--><section><p>Name: <!-- -->Grace</p><p>Primary: <span>Server says hello to Grace</span></p><p>Peer: <span>Server says hello to Grace</span></p><button>Rename</button><div><em>Receipt: renamed to Grace</em></div></section><!--/$--></main>
```
