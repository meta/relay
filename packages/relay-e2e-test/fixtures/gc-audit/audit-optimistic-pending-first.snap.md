## Console

```
network: AppHomeQuery
navigate: Settings
network: AppSettingsQuery
navigate: Home
dry gc: would remove settings
refresh: settings
network: AppSettingsQuery
preview: apply
navigate: Settings
preview: revert
finding: {"fragment":"AppSettingsQuery","kind":"recovery_unknown","liveResolverSuspended":false,"operation":"AppSettingsQuery","pass":1,"readKind":"subscription","typename":"Settings"}
server: deliver
refresh: done
counts: {"collectedRecords":1,"dryCollections":1,"emitted":1,"observations":1,"reads":10,"readsTouchingCollected":2,"restoredBeforeRead":1,"restoredByWrites":1,"tombstones":0}
```

## HTML

```html
<main>Hello, Alice</main><nav><button>Home</button><button>Settings</button></nav><aside>Theme: dark, size 14</aside><footer>Garbage collections: 1</footer><button>Refresh</button><button>Preview</button><button>Revert</button><button>Deliver</button><button>Report</button>
```
