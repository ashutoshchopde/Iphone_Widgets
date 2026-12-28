# Habit Tracker Widget for Scriptable

Show a read-only view of Habit Tracker progress on the iPhone Home Screen and supported Lock Screen widget families. The widget runs locally in Scriptable, reads a manually imported snapshot, and makes no network requests.

[← Back to iPhone Widgets](../README.md)

## Features

- Today Build habits, grouped by their time slot and ordered with pending items before completed items.
- Completed habits and tasks remain visible with a checkmark and a strikethrough treatment.
- Due and overdue To-Do tasks, plus task occurrences completed today.
- Current-week progress for weekly-frequency Build habits.
- Per-row deep links in medium and large widgets. A habit opens its calendar; a task opens its matching To-Do occurrence in Habit Tracker.
- Small and Lock Screen layouts use the widget's single tap target to open the first available item.
- Small, medium, large and supported Lock Screen accessory layouts.
- Stale-snapshot messaging instead of presenting yesterday's data as current.
- Schema v2 validation, import preview and verified temporary writes with backup/rollback. Existing schema v1 snapshots remain importable.

## Install

1. Complete the one-time [Scriptable installer setup](../Daily_Motivational_Quotes/docs/INSTALLATION.md).
2. Tap [Install Habit Tracker scripts](https://open.scriptable.app/run/InstallWidgets?target=habit-tracker).
3. In Scriptable, open the settings for `ImportHabitSnapshot` and enable **File URLs** as a share-sheet input. Keep **Always run in app** enabled so the importer runs in Scriptable rather than the smaller share extension.
4. Open Habit Tracker on the iPhone and choose **Settings → Data & Backup → Export Widget Snapshot**.
5. Choose Scriptable from the iOS share sheet, select `ImportHabitSnapshot` if prompted, and confirm the preview.
6. Add a Scriptable widget to the Home Screen or supported Lock Screen surface and select `HabitTrackerWidget`.

See [INSTALLATION.md](docs/INSTALLATION.md) for the complete setup and refresh workflow.

## Update the snapshot

After changing habits, task completion or schedules, export a fresh widget snapshot from Habit Tracker and share it to `ImportHabitSnapshot` again. The importer replaces only its local Scriptable snapshot; it does not edit Habit Tracker data.

A widget item tap opens the corresponding record in the PWA. After changing that record, repeat the export/share/import step to transfer the new status back to Scriptable. The separate app sandboxes do not support a silent PWA-to-Scriptable file write, so this is a user-initiated handoff rather than automatic background sync.

## Data and privacy

Schema v2 includes the item IDs needed for deep links, sanitized habit/task display names, validated colors, scheduled Build statuses and slots, weekly progress, due task occurrences, tasks completed today, the local date and timezone. It excludes categories, notes, checklist contents, Break/Reduce details, raw activity history, goal records, vault data and full backup contents. Habit and task names may still be personal information visible on the Home or Lock Screen; review widget visibility and share destinations.

The widget reads one JSON file from Scriptable's local documents directory. It uses no HTTP requests, remote storage, credentials or account sync. The snapshot is a display convenience, not a backup and cannot restore Habit Tracker. Keep a separate plain or encrypted JSON backup for recovery.

## Platform limitation

The script requests its next refresh after the next local day boundary. iOS decides actual widget refresh timing and may defer or coalesce updates. Importing a fresh snapshot does not guarantee an immediate widget redraw; run `HabitTrackerWidget` in Scriptable to preview the latest imported data.

## Files

| Path | Purpose |
|---|---|
| `scripts/HabitTrackerWidget.js` | Offline, read-only widget renderer |
| `scripts/ImportHabitSnapshot.js` | Schema validation, preview and local import |
| `docs/INSTALLATION.md` | Install, configure and update the widget |
| `docs/DEVICE_TESTING.md` | Physical-device and accessibility checklist |

## License

MIT — see [LICENSE](../LICENSE).
