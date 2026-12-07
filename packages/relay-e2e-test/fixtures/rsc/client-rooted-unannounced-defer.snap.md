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
fixture:template/__generated__/ClientProfile_bio.graphql.ts
fixture:template/__generated__/ClientProfile_name.graphql.ts
```

## SSR HTML

```html
<main><!--$?--><template id="B:0"></template><p>Loading profile...</p><!--/$--></main>
```

## HTML

```html
<main><!--$--><section><p>Hi<!-- -->, <!-- -->Ada</p><!--$--><div><p>Name: <!-- -->Ada</p><!--$--><p>Bio of <!-- -->Ada<!-- -->: <!-- -->Wrote the first program.</p><!--/$--></div><!--/$--></section><!--/$--></main>
```
