## Console

```
network: AppProfileQuery
uploads: subscribed (listeners: 1)
uploads: start
uploads: subscribed (listeners: 2)
uploads: subscribed (listeners: 3)
navigate: Settings
network: AppSettingsQuery
navigate: Home
dry gc: would remove settings
rerender
uploads: subscribed (listeners: 4)
uploads: subscribed (listeners: 5)
uploads: finish
uploads: unsubscribed (listeners: 4)
uploads: unsubscribed (listeners: 3)
uploads: unsubscribed (listeners: 2)
uploads: unsubscribed (listeners: 1)
counts: {"collectedRecords":1,"dryCollections":1,"emitted":0,"observations":0,"readsTouchingCollected":0,"restoredBeforeRead":0,"restoredByWrites":0,"tombstones":1}
```

## HTML

```html
<button>Upload photo</button><button>Finish upload</button><button>Rerender</button><main style="">Alice: photo.jpg (render 1)</main><nav><button>Home</button><button>Settings</button></nav><footer>Garbage collections: 1</footer><button>Report</button>
```
