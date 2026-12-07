## Network

```
GET / -> 200 text/html
POST /graphql AvatarPickerRefetchQuery -> 200 text/x-component
```

## Browser Modules

```
fixture:template/AvatarPicker.tsx
fixture:template/__generated__/AvatarPickerRefetchQuery.graphql.ts
fixture:template/__generated__/AvatarPicker_user.graphql.ts
```

## SSR HTML

```html
<main><section><p>Primary: <span>Ada<!-- --> at <!-- -->1<!-- -->x</span></p><p>Peer: <span>Ada<!-- --> at <!-- -->1<!-- -->x</span></p><button>Enlarge</button></section></main>
```

## HTML

```html
<main><section><p>Primary: <span>Ada at 2x</span></p><p>Peer: <span>Ada at 2x</span></p><button>Enlarge</button></section></main>
```
