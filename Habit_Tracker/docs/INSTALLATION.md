# Habit Tracker Scriptable Widget Installation

## Requirements

- An iPhone with Scriptable installed.
- Habit Tracker available on the iPhone, including its **Export Widget Snapshot** Settings action.
- The one-time `InstallWidgets` helper from the parent iPhone Widgets project.

## 1. Install the scripts

If `InstallWidgets` is not already in Scriptable, import the helper once using the [parent installation guide](../../Daily_Motivational_Quotes/docs/INSTALLATION.md). On iPhone, open the helper package from Files and choose **Share → Scriptable**.

After the helper is installed, tap [Install Habit Tracker scripts](https://open.scriptable.app/run/InstallWidgets?target=habit-tracker). Confirm the installer. It downloads the two allowlisted Habit Tracker scripts over HTTPS, validates their source markers, backs up an existing script before replacement, and does not access the widget data file.

## 2. Configure the importer

Open Scriptable and locate `ImportHabitSnapshot`.

1. Open that script's settings.
2. Enable **File URLs** as a share-sheet input. Scriptable uses this setting to pass a file shared by another app to the script.
3. Keep **Always run in app** enabled. Scriptable documents that share-sheet extensions have less memory available than the main app.

The importer also has a Files document-picker fallback when it is launched without a shared file URL.

## 3. Export and import from Habit Tracker

1. Open Habit Tracker on the iPhone.
2. Go to **Settings → Data & Backup → Export Widget Snapshot**.
3. Choose **Scriptable** in the native iOS share sheet.
4. Select `ImportHabitSnapshot` if Scriptable prompts you to choose a script.
5. Review the snapshot date, Today, task and weekly counts.
6. Tap **Import snapshot**. Cancel leaves the previous widget snapshot unchanged.

The importer accepts current schema v2 snapshots and legacy schema v1 snapshots. It validates IDs, dates, colors, count ranges, task statuses, summary totals and the 100,000-byte UTF-8 size limit. It writes a temporary file, verifies it, backs up the previous snapshot and verifies the new destination. A partial write attempts to roll back to the previous snapshot.

## 4. Add the widget

1. Long-press the iPhone Home Screen and tap **Edit → Add Widget**.
2. Search for **Scriptable** and choose a supported widget size.
3. Add the widget, long-press it, choose **Edit Widget**, and select `HabitTrackerWidget` as the script.
4. For Lock Screen widgets, choose a Scriptable accessory family and select the same script where the selected family is supported.

Medium and large Home Screen widgets provide individual item tap targets. Tapping a habit opens its calendar in Habit Tracker; tapping a task opens the matching To-Do occurrence. Small and Lock Screen layouts have a single tap target and open the first available item.

The widget shows pending items before completed items. Completed rows show a checkmark and a strikethrough treatment. Larger layouts also show due tasks and weekly goal progress.

## 5. Refresh the snapshot

After changing a habit, completing a task or changing schedules:

1. Return to Habit Tracker.
2. Choose **Settings → Data & Backup → Export Widget Snapshot**.
3. Share the exported file to Scriptable and confirm the import.

This is a user-initiated local handoff. The PWA cannot silently write into Scriptable's private documents directory, and the widget does not poll the PWA or access its IndexedDB. iOS controls the actual widget refresh time and may defer it. Run `HabitTrackerWidget` in Scriptable to preview the most recently imported snapshot.

## Troubleshooting

- **No file received:** Check that `File URLs` is enabled for `ImportHabitSnapshot`, then share the JSON file again.
- **Importer opens but asks to choose a file:** The share sheet did not pass a file URL. Use the Files picker and select the exported JSON.
- **Snapshot rejected:** Export again from the current Habit Tracker version. Do not edit the JSON by hand.
- **Widget says missing:** Import a snapshot into Scriptable's local documents directory.
- **Widget says out of date:** Export and import a fresh snapshot; a widget redraw alone cannot update stored data.
- **A widget tap says the item is unavailable:** The item or its occurrence changed after the snapshot. Export and import a fresh snapshot.
- **Widget does not refresh immediately:** iOS chooses widget refresh timing. Open Scriptable and run `HabitTrackerWidget` to preview it, or wait for the next system refresh.

## Security boundaries

The importer only reads the file deliberately selected by the user or passed by the iOS share sheet. The widget reads its single local JSON snapshot. Neither script has a network request or a PWA write path. The snapshot includes opaque item IDs for local deep links and sanitized display names, but it excludes task checklist contents, notes, raw activity history and full backup data.
