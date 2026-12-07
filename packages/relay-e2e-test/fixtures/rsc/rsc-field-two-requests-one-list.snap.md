## Console

```
error: Encountered two children with the same key, `["1","rsc$4ecaa60871cc80e7(size:7)","PageQuery.\"user\".\"card\""]`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.
```

## Network

```
GET / -> 200 text/html
```

## SSR HTML

```html
<main><p>Tags: <!-- -->a<!-- -->, <!-- -->b</p><ul><p>en-US: hello User 1<!-- -->, <!-- -->picture 7</p><p>en-US: hello User 1<!-- -->, <!-- -->picture 7</p></ul><ul><p>en-US: hello User 1<!-- -->, <!-- -->picture 7</p><p>en-US: hello User 1<!-- -->, <!-- -->picture 7</p></ul></main>
```

## HTML

```html
<main><p>Tags: <!-- -->a<!-- -->, <!-- -->b</p><ul><p>en-US: hello User 1<!-- -->, <!-- -->picture 7</p><p>en-US: hello User 1<!-- -->, <!-- -->picture 7</p></ul><ul><p>en-US: hello User 1<!-- -->, <!-- -->picture 7</p><p>en-US: hello User 1<!-- -->, <!-- -->picture 7</p></ul></main>
```
