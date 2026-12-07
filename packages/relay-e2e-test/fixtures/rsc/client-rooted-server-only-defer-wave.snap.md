## Server Console

```
ssr: POST /graphql ClientProfileQuery
```

## Network

```
GET / -> 200 text/html
POST /graphql ClientProfileQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/ClientProfile.tsx
fixture:template/__generated__/ClientProfileQuery.graphql.ts
```

## SSR HTML

```html
<main><!--$?--><template id="B:0"></template><p>Loading profile...</p><!--/$--></main>
```

## HTML

```html
<main><!--$--><section><h1>Ada</h1><p>Hi<!-- -->, <!-- -->Ada<!-- --> (<!--$-->54<!-- --><!--/$--> <!-- -->secret characters)</p></section><!--/$--></main>
```
