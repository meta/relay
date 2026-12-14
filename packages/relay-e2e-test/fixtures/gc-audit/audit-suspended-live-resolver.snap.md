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
dry gc: would remove client:alice:$r:avatar(size:64), settings
rerender
finding: {"fragment":"","kind":"live_resolver_promise_candidate","liveResolverSuspended":true,"operation":"","pass":1,"readKind":"liveResolverPromise","typename":"__RELAY_RESOLVER__"}
uploads: subscribed (listeners: 4)
finding: {"fragment":"","kind":"live_resolver_promise_candidate","liveResolverSuspended":true,"operation":"","pass":1,"readKind":"liveResolverPromise","typename":"__RELAY_RESOLVER__"}
uploads: subscribed (listeners: 5)
uploads: finish
finding: {"fragment":"AppProfileQuery","kind":"recovery_unknown","liveResolverSuspended":false,"operation":"AppProfileQuery","pass":1,"readKind":"subscription","typename":"__RELAY_RESOLVER__"}
uploads: unsubscribed (listeners: 4)
uploads: unsubscribed (listeners: 3)
uploads: unsubscribed (listeners: 2)
uploads: unsubscribed (listeners: 1)
counts: {"collectedRecords":2,"dryCollections":1,"emitted":3,"observations":3,"reads":14,"readsTouchingCollected":3,"restoredBeforeRead":0,"restoredByWrites":0,"tombstones":2}
```

## HTML

```html
<button>Upload photo</button><button>Finish upload</button><button>Rerender</button><main style="">Alice: photo.jpg (render 1)</main><nav><button>Home</button><button>Settings</button></nav><footer>Garbage collections: 1</footer><button>Report</button>
```
