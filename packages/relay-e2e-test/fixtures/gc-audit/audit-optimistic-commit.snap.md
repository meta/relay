## Console

```
network: AppHomeQuery
navigate: Settings
network: AppSettingsQuery
navigate: Home
dry gc: would remove settings
save: commit
network: AppSaveThemeMutation
save: done
navigate: Settings
counts: {"collectedRecords":1,"dryCollections":1,"emitted":0,"observations":0,"reads":9,"readsTouchingCollected":0,"restoredBeforeRead":0,"restoredByWrites":1,"tombstones":0}
```

## HTML

```html
<main>Hello, Alice</main><nav><button>Home</button><button>Settings</button></nav><aside>Theme: light, size 16</aside><footer>Garbage collections: 1</footer><button>Save</button><button>Report</button>
```
