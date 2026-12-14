## Console

```
network: AppHomeQuery
navigate: Settings
network: AppSettingsQuery
navigate: Home
dry gc: would remove settings
refresh: settings
network: AppRefreshQuery
refresh: settings done, released
dry gc: would remove settings
navigate: Settings
finding: {"fragment":"AppSettingsQuery","kind":"recovery_unknown","liveResolverSuspended":false,"operation":"AppSettingsQuery","pass":2,"readKind":"lookup","typename":"Settings"}
counts: {"collectedRecords":2,"dryCollections":2,"emitted":1,"observations":1,"reads":9,"readsTouchingCollected":1,"restoredBeforeRead":0,"restoredByWrites":1,"tombstones":1}
```

## HTML

```html
<main>Hello, Alice</main><nav><button>Home</button><button>Settings</button></nav><aside>Theme: dark, size 14</aside><footer>Garbage collections: 2</footer><button>Refresh settings</button><button>Report</button>
```
