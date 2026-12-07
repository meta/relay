## Network

```
GET / -> 200 text/html
GET /page ?page=editor -> 200 text/x-component
GET /page -> 200 text/x-component
```

## Browser Modules

```
fixture:template/Avatar.tsx
fixture:template/Card.tsx
fixture:template/Editor.tsx
fixture:template/__generated__/Avatar_user.graphql.ts
fixture:template/__generated__/Card_user.graphql.ts
```

## Evaluated

```
JSON.stringify([[...new Set(document.__cardRenders)], [...new Set(document.__avatarRenders)]])
"[[\"2.jpg\"],[\"2.jpg\"]]"
```

## SSR HTML

```html
<main><p>Card: <!-- -->Ada<!-- -->, <!-- -->1.jpg</p><p>Avatar: <!-- -->1.jpg</p></main>
```

## HTML

```html
<main><p>Card: Ada, 2.jpg</p><p>Avatar: 2.jpg</p></main>
```
