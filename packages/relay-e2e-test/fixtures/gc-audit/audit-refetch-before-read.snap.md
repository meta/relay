## Console

```
network: AppHomeQuery
navigate: Settings
network: AppSettingsQuery
navigate: Home
dry gc: would remove settings
navigate: Settings
network: AppSettingsQuery
counts: {"collectedRecords":1,"dryCollections":1,"emitted":0,"observations":0,"reads":6,"readsTouchingCollected":0,"restoredBeforeRead":0,"restoredByWrites":1,"tombstones":0}
```

## HTML

```html
<main>Hello, Alice</main><nav><button>Home</button><button>Settings</button></nav><aside>Theme: dark</aside><footer>Garbage collections: 1</footer><button>Report</button>
```
