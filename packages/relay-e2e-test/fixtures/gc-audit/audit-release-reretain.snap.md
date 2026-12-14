## Console

```
network: AppHomeQuery
navigate: Settings
network: AppSettingsQuery
navigate: Home
dry gc: would remove settings
navigate: Settings
finding: {"fragment":"AppSettingsQuery","kind":"recovery_unknown","liveResolverSuspended":false,"operation":"AppSettingsQuery","pass":1,"readKind":"lookup","typename":"Settings"}
counts: {"collectedRecords":1,"dryCollections":1,"emitted":1,"observations":1,"reads":8,"readsTouchingCollected":1,"restoredBeforeRead":0,"restoredByWrites":0,"tombstones":1}
```

## HTML

```html
<main>Hello, Alice</main><nav><button>Home</button><button>Settings</button></nav><aside>Theme: dark</aside><footer>Garbage collections: 1</footer><button>Report</button>
```
