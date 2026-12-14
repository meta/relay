## Console

```
network: AppHomeQuery
navigate: Settings
network: AppSettingsQuery
navigate: Home
dry gc: would remove settings
preview: apply
navigate: Settings
finding: {"fragment":"AppSettingsQuery","kind":"partial_restore_unverified","liveResolverSuspended":false,"operation":"AppSettingsQuery","pass":1,"readKind":"lookup","typename":"Settings"}
preview: revert
finding: {"fragment":"AppSettingsQuery","kind":"recovery_unknown","liveResolverSuspended":false,"operation":"AppSettingsQuery","pass":1,"readKind":"subscription","typename":"Settings"}
counts: {"collectedRecords":1,"dryCollections":1,"emitted":2,"observations":2,"reads":9,"readsTouchingCollected":2,"restoredBeforeRead":0,"restoredByWrites":0,"tombstones":1}
```

## HTML

```html
<main>Hello, Alice</main><nav><button>Home</button><button>Settings</button></nav><aside>Theme: dark, size 14</aside><footer>Garbage collections: 1</footer><button>Preview</button><button>Revert</button><button>Report</button>
```
