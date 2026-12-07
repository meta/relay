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
<main><div><button>Hide</button><!--$?--><template id="B:0"></template><p>Loading profile...</p><!--/$--></div></main>
```

## HTML

```html
<main><div><button>Hide</button><!--$--><!--/$--><section><h1>Ada</h1><div><p>Hi, Ada (23 email characters)</p><span>Stats are ready</span><span>Badge is ready</span></div></section></div></main>
```
