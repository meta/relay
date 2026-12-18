## Console

```
uploads: subscribed (listeners: 1)
uploads: start
uploads: subscribed (listeners: 2)
uploads: subscribed (listeners: 3)
navigate: Settings
navigate: Home
gc: removed settings; kept alice, client:alice:$r:avatar(size:64), client:root
rerender
uploads: subscribed (listeners: 4)
uploads: subscribed (listeners: 5)
uploads: finish
uploads: unsubscribed (listeners: 4)
uploads: unsubscribed (listeners: 3)
uploads: unsubscribed (listeners: 2)
uploads: unsubscribed (listeners: 1)
```

## HTML

```html
<button>Upload photo</button><button>Finish upload</button><button>Rerender</button><main style="">Alice: photo.jpg (render 1)</main><nav><button>Home</button><button>Settings</button></nav><footer>Garbage collections: 1</footer>
```
