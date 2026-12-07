## Network

```
GET / -> 200 text/html
GET /page ?reverse=1 -> 200 text/x-component
```

## Browser Modules

```
fixture:template/Identity.tsx
fixture:template/UserBadge.tsx
fixture:template/__generated__/UserBadge_user.graphql.ts
```

## Evaluated

```
document.querySelector('ul').textContent
"Card of Ada id :R26:Card of Grace id :R2a:Card of Linus id :R2e:"
```

## SSR HTML

```html
<main><!--$?--><template id="B:0"></template><p>Loading users...</p><!--/$--></main>
```

## HTML

```html
<main><!--$--><section><p>Users: <!-- -->Grace, Ada, Linus</p><ul><li>Card of <!-- -->Grace<!-- --> <span>id <!-- -->:R2a:</span></li><li>Card of <!-- -->Ada<!-- --> <span>id <!-- -->:R26:</span></li><li>Card of <!-- -->Linus<!-- --> <span>id <!-- -->:R2e:</span></li></ul><ul><li>Badge of <!-- -->Grace</li><li>Badge of <!-- -->Ada</li><li>Badge of <!-- -->Linus</li></ul></section><!--/$--></main>
```
