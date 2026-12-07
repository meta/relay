## Network

```
GET / -> 200 text/html
GET /page ?again=1 -> 200 text/x-component
```

## Browser Modules

```
fixture:template/Identity.tsx
```

## SSR HTML

```html
<main><p>Users: <!-- -->A, B</p><ul><li>Panel of <!-- -->Common<!-- --> <span>id <!-- -->:R26:</span></li><li>Panel of <!-- -->Common<!-- --> <span>id <!-- -->:R2a:</span></li></ul></main>
```

## HTML

```html
<main><p>Users: <!-- -->B, A</p><ul><li>Panel of <!-- -->Common<!-- --> <span>id <!-- -->:R2a:</span></li><li>Panel of <!-- -->Common<!-- --> <span>id <!-- -->:R26:</span></li></ul></main>
```
