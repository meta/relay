## Network

```
GET / -> 200 text/html
```

## Browser Modules

```
fixture:template/Card.tsx
fixture:template/IdTag.tsx
fixture:template/__generated__/Card_user.graphql.ts
```

## Evaluated

```
modules.filter(name => /ProfilePanel_user|CardBadge_user|Banner_query/.test(name))
[]
```

## SSR HTML

```html
<main><header data-server-id=":S1:">LOUD<!-- -->: <!-- -->Ada<span id=":R11:">banner<!-- -->-id</span></header><section><h2>Hi<!-- -->, <!-- -->Ada<!-- --> (<!-- -->23<!-- -->)</h2></section><section><h2>Hello<!-- -->, <!-- -->Ada<!-- --> (<!-- -->23<!-- -->)</h2></section><section><h2>Hi<!-- -->, <!-- -->Ada<!-- --> (<!-- -->23<!-- -->)</h2></section><aside><button>Ada<!-- --> card <!-- -->closed</button><em data-server-id=":S2:">Badge<!-- -->: <!-- -->23<span id=":R4l:">badge<!-- -->-id</span></em></aside></main>
```

## HTML

```html
<main><header data-server-id=":S1:">LOUD<!-- -->: <!-- -->Ada<span id=":R11:">banner<!-- -->-id</span></header><section><h2>Hi<!-- -->, <!-- -->Ada<!-- --> (<!-- -->23<!-- -->)</h2></section><section><h2>Hello<!-- -->, <!-- -->Ada<!-- --> (<!-- -->23<!-- -->)</h2></section><section><h2>Hi<!-- -->, <!-- -->Ada<!-- --> (<!-- -->23<!-- -->)</h2></section><aside><button>Ada<!-- --> card <!-- -->open</button><em data-server-id=":S2:">Badge<!-- -->: <!-- -->23<span id=":R4l:">badge<!-- -->-id</span></em></aside></main>
```
