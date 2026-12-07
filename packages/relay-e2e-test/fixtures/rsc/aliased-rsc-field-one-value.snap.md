## Console

```
 Server  rendered panel Handed off
 Server  rendered panel Client-rooted
```

## Server Console

```
rsc: rendered panel Handed off
rsc: rendered panel Client-rooted
rsc: rendered panel Client-rooted
ssr: POST /graphql ClientCardQuery
```

## Network

```
GET / -> 200 text/html
POST /graphql ClientCardQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/ClientCard.tsx
fixture:template/ServerCard.tsx
fixture:template/__generated__/ClientCardQuery.graphql.ts
fixture:template/__generated__/ServerCard_user.graphql.ts
```

## SSR HTML

```html
<main><section><p>Handed-off first: <span>Handed off<!-- -->, <!-- -->Ada</span></p><p>Handed-off second: <span>Handed off<!-- -->, <!-- -->Ada</span></p><p>Handed-off scores: <!-- -->42<!-- --> and <!-- -->42</p></section><!--$--><section><p>Client-rooted first: <span>Client-rooted<!-- -->, <!-- -->Ada</span></p><p>Client-rooted second: <span>Client-rooted<!-- -->, <!-- -->Ada</span></p><p>Client-rooted scores: <!-- -->42<!-- --> and <!-- -->42</p></section><!--/$--></main>
```

## HTML

```html
<main><section><p>Handed-off first: <span>Handed off<!-- -->, <!-- -->Ada</span></p><p>Handed-off second: <span>Handed off<!-- -->, <!-- -->Ada</span></p><p>Handed-off scores: <!-- -->42<!-- --> and <!-- -->42</p></section><!--$--><section><p>Client card hydrated</p><p>Client-rooted first: <span>Client-rooted<!-- -->, <!-- -->Ada</span></p><p>Client-rooted second: <span>Client-rooted<!-- -->, <!-- -->Ada</span></p><p>Client-rooted scores: <!-- -->42<!-- --> and <!-- -->42</p></section><!--/$--></main>
```
