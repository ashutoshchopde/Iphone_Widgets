# Habit Tracker Widget for Scriptable

Show a read-only view of Habit Tracker progress on the iPhone Home Screen and supported Lock Screen widget families. The widget runs locally in Scriptable, reads a manually imported snapshot, and makes no network requests.

[← Back to iPhone Widgets](../README.md)

## Features

- Today progress for active Build habits scheduled today.
- Current-week progress for weekly-frequency Build habits.
- Per-habit display colors and completion markers.
- Small, medium, large and supported Lock Screen accessory layouts.
- Stale-snapshot messaging instead of presenting yesterday's data as current.
- Strict schema validation and an import preview before replacing Scriptable's local file.
- Verified temporary writes, one previous-snapshot backup and rollback on a failed write.
- No write path to Habit Tracker and no background network synchronization.

## Install

1. Complete the one-time [Scriptable installer setup](../Daily_Motivational_Quotes/docs/INSTALLATION.md).
2. Tap [Install Habit Tracker scripts](https://open.scriptable.app/run/InstallWidgets?target=habit-tracker).
3. In Scriptable, open the settings for `ImportHabitSnapshot` and enable **File URLs** as a share-sheet input. Keep **Always run in app** enabled so the importer runs in Scriptable rather than the smaller share extension.
4. Open Habit Tracker on the iPhone and choose **Settings → Data & Backup → Export Widget Snapshot**.
5. Choose Scriptable from the iOS share sheet, select `ImportHabitSnapshot` if prompted, and confirm the preview.
6. Add a Scriptable widget to the Home Screen or supported Lock Screen surface and select `HabitTrackerWidget`.

See [INSTALLATION.md](docs/INSTALLATION.md) for the complete setup and refresh workflow.

## Update the snapshot

The widget is not live-linked to the PWA. After changing habits, completion state or schedules, export a new widget snapshot in Habit Tracker and share it to `ImportHabitSnapshot` again. The importer replaces only its own read-only widget file; it does not edit PWA data.

## Data and privacy

The snapshot contains habit display names, validated colors, scheduled Build statuses, weekly progress, the local date and timezone. It deliberately excludes habit IDs, categories, notes, tasks, Break/Reduce details, raw activity history, goal records, vault data and full backup contents. Habit names may still be personal information visible on the Home or Lock Screen; review the widget's visibility and the destination you choose in the share sheet.

The widget reads one JSON file from Scriptable's local documents directory. It uses no HTTP requests, remote storage, credentials or account sync. The snapshot is a display convenience, not a backup and cannot restore Habit Tracker. Keep a separate plain or encrypted JSON backup for recovery.

## Platform limitation

The script requests its next refresh after the next local day boundary. iOS decides the actual widget refresh timing and may defer or coalesce updates. A fresh data snapshot is not the same as an immediate widget redraw.

## Files

| Path | Purpose |
|---|---|
| `scripts/HabitTrackerWidget.js` | Offline read-only widget renderer |
| `scripts/ImportHabitSnapshot.js` | Schema validation, preview and local import |
| `docs/INSTALLATION.md` | Install, configure and update the widget |
| `docs/DEVICE_TESTING.md` | Physical-device and accessibility checklist |

## License

MIT — see [LICENSE](../LICENSE).
