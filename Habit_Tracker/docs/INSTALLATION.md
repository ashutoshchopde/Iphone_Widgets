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
5. Review the snapshot date, Today and weekly counts.
6. Tap **Import snapshot**. Cancel leaves the previous widget snapshot unchanged.

The importer validates the schema, dates, colors, count ranges, summary totals and 100,000-byte UTF-8 size limit. It writes a temporary file, verifies it, backs up the previous snapshot and verifies the new destination. A partial write attempts to roll back to the previous snapshot.

## 4. Add the widget

1. Long-press the iPhone Home Screen and tap **Edit → Add Widget**.
2. Search for **Scriptable** and choose a supported widget size.
3. Add the widget, long-press it, choose **Edit Widget**, and select `HabitTrackerWidget` as the script.
4. For Lock Screen widgets, choose a Scriptable accessory family and select the same script where the selected family is supported.

The Home Screen widget shows Today habits and, in larger layouts, weekly goals. Compact Lock Screen families show a simplified daily completion summary.

## 5. Refresh the snapshot

Export and import a fresh snapshot after marking habits complete or changing schedules. The widget deliberately does not poll the PWA or access its IndexedDB. It requests a refresh after the next local day boundary, but iOS controls the actual refresh time and may defer it.

## Troubleshooting

- **No file received:** Check that `File URLs` is enabled for `ImportHabitSnapshot`, then share the JSON file again.
- **Importer opens but asks to choose a file:** The share sheet did not pass a file URL. Use the Files picker and select the exported JSON.
- **Snapshot rejected:** Export again from the current Habit Tracker version. Do not edit the JSON by hand.
- **Widget says missing:** Import a snapshot into Scriptable's local documents directory.
- **Widget says out of date:** Export and import a fresh snapshot; a widget redraw alone cannot update stored data.
- **Widget does not refresh immediately:** iOS chooses widget refresh timing. Open Scriptable and run `HabitTrackerWidget` to preview it, or wait for the next system refresh.

## Security boundaries

The importer only reads the file deliberately selected by the user or passed by the iOS share sheet. The widget reads its single local JSON snapshot. Neither script has a network request or a PWA write path. The snapshot is intentionally smaller than a full backup but still contains the habit display names you choose to show on a screen.
