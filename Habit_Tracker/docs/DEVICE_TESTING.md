# Habit Tracker Widget Device Testing

Automated tests validate the snapshot schemas, file-size constraints, safe projection, deep-link URL construction, rollback behavior and JavaScript syntax. They do not emulate Scriptable rendering, iOS share-sheet behavior, widget scheduling, VoiceOver or physical-device storage access.

## Installation and data handoff

- [ ] Import `InstallWidgets` from Files into Scriptable.
- [ ] Install Habit Tracker scripts with the direct installer link.
- [ ] Enable `File URLs` and `Always run in app` on `ImportHabitSnapshot`.
- [ ] Export a snapshot from Habit Tracker and share it to Scriptable.
- [ ] Confirm the preview date, Today, task and weekly counts.
- [ ] Cancel once and verify the previously imported snapshot is unchanged.
- [ ] Import again and confirm the new snapshot is visible in the widget.
- [ ] Test the Files document-picker fallback when no file URL is supplied.
- [ ] Import a schema v1 snapshot and confirm legacy compatibility.
- [ ] Import a schema v2 snapshot and confirm habit and task deep-link metadata is retained.

## Data integrity and privacy

- [ ] Confirm Break and Reduce habits do not appear in the Build widget.
- [ ] Confirm paused and archived habits are excluded.
- [ ] Confirm intentional rest days and unscheduled daily habits are omitted.
- [ ] Confirm a non-rest skip reason remains a pending scheduled opportunity.
- [ ] Confirm quantitative and timer Build habits reflect their existing completion state.
- [ ] Confirm due and overdue tasks appear, and only task occurrences completed today appear as completed.
- [ ] Confirm pending habits and tasks appear before completed rows.
- [ ] Confirm imported data contains no categories, notes, task checklist contents, raw activity history, vault data or full backup contents.
- [ ] Confirm opaque item IDs are present only for local deep links and malformed IDs are rejected.
- [ ] Confirm malformed, modified, oversized and mismatched-total files are rejected without replacing the previous snapshot.
- [ ] Confirm a failed destination write restores the previous widget snapshot.
- [ ] Confirm Scriptable widget rendering works with network access disabled.

## Deep links and completion state

- [ ] On a medium widget, tap a daily habit and confirm its calendar opens at the snapshot date.
- [ ] Tap a weekly goal and confirm that habit's calendar opens.
- [ ] Tap a pending task and confirm the matching To-Do occurrence is scrolled into view with its completion control focused.
- [ ] Tap a task completed today and confirm the matching completed occurrence is located.
- [ ] Delete or change an item after importing; confirm its stale link shows a safe message instead of opening a different record.
- [ ] On a small widget, confirm the single tap target opens the first pending item when one exists.
- [ ] After changing a status in Habit Tracker, export and import again; confirm the next widget render reflects the new status.

## Layout and accessibility

- [ ] Test Home Screen small, medium and large widget families.
- [ ] Test Lock Screen inline, circular and rectangular families where Scriptable supports them.
- [ ] Test long habit/task names, no due items, no weekly goals and fully completed days.
- [ ] Check light and dark appearance, Dynamic Type and display zoom.
- [ ] Enable VoiceOver and check that Today/task counts and item status are announced in a useful order.

## Refresh behavior

- [ ] Confirm the widget reports an out-of-date snapshot after local midnight if no new export was imported.
- [ ] Import a fresh snapshot and confirm it appears on the next render.
- [ ] Record the actual refresh delay; iOS may defer or coalesce widget updates.

Record iPhone model, iOS version, Scriptable version, widget family and observed result for each device test. Do not describe the integration as device-verified until these checks have been completed on physical hardware.
