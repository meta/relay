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
collection: {"pass":1,"totalRecords":4,"wouldCollectRecords":2}
dry gc: would remove client:alice:$r:avatar(size:64), settings
uploads: finish
finding: {"fragment":"AppProfileQuery","kind":"recovery_unknown","liveResolverSuspended":false,"operation":"AppProfileQuery","pass":1,"readKind":"subscription","typename":"__RELAY_RESOLVER__"}
uploads: unsubscribed (listeners: 2)
uploads: unsubscribed (listeners: 1)
counts: {"collectedRecords":2,"dryCollections":1,"emitted":1,"observations":1,"reads":12,"readsTouchingCollected":1,"restoredBeforeRead":0,"restoredByWrites":0,"tombstones":2}
```

## HTML

```html
<button>Upload photo</button><button>Finish upload</button><main style="">Alice: photo.jpg</main><nav><button>Home</button><button>Settings</button></nav><footer>Garbage collections: 1</footer><button>Report</button>
```
