## Console

```
 Server  Profile rendered
 Server  notes resolved
```

## Server Console

```
rsc: Profile rendered
rsc: notes resolved
```

## Network

```
GET / -> 200 text/html
```

## SSR HTML

```html
<main><h1>Ada</h1><p>Card for <!-- -->Ada</p><!--$--><section><h2>Profile</h2><p>Card for <!-- -->Ada</p><!--$?--><template id="B:0"></template><p>Loading notes...</p><!--/$--></section><!--/$--></main>
```

## HTML

```html
<main><h1>Ada</h1><p>Card for <!-- -->Ada</p><!--$--><section><h2>Profile</h2><p>Card for <!-- -->Ada</p><!--$--><p>Notes: <!-- -->Prefers analytical engines.</p><!--/$--></section><!--/$--></main>
```
