# Habit Tracker Widget Device Testing

Automated tests validate the snapshot schema, file-size constraints, safe projection, rollback behavior and JavaScript syntax. They do not emulate Scriptable rendering, iOS share-sheet behavior, widget scheduling, VoiceOver or physical-device storage access.

## Installation and data handoff

- [ ] Import `InstallWidgets` from Files into Scriptable.
- [ ] Install Habit Tracker scripts with the direct installer link.
- [ ] Enable `File URLs` and `Always run in app` on `ImportHabitSnapshot`.
- [ ] Export a snapshot from Habit Tracker and share it to Scriptable.
- [ ] Confirm the preview date, Today count and weekly count.
- [ ] Cancel once and verify the previously imported snapshot is unchanged.
- [ ] Import again and confirm the new snapshot is visible in the widget.
- [ ] Test the Files document-picker fallback when no file URL is supplied.

## Data integrity and privacy

- [ ] Confirm Break and Reduce habits do not appear in the Build widget.
- [ ] Confirm paused and archived habits are excluded.
- [ ] Confirm intentional rest days and unscheduled daily habits are omitted.
- [ ] Confirm a non-rest skip reason remains a pending scheduled opportunity.
- [ ] Confirm quantitative and timer Build habits reflect their existing completion state.
- [ ] Confirm the imported file contains no habit IDs, notes, tasks, raw activity history, vault data or full backup contents.
- [ ] Confirm malformed, modified, oversized and mismatched-total files are rejected without replacing the previous snapshot.
- [ ] Confirm a failed destination write restores the previous widget snapshot.
- [ ] Confirm Scriptable widget rendering works with network access disabled.

## Layout and accessibility

- [ ] Test Home Screen small, medium and large widget families.
- [ ] Test Lock Screen inline, circular and rectangular families where Scriptable supports them.
- [ ] Test long habit names, no scheduled habits, no weekly goals and fully completed days.
- [ ] Check light and dark appearance, Dynamic Type and display zoom.
- [ ] Enable VoiceOver and check that Today/weekly counts and habit state are announced in a useful order.

## Refresh behavior

- [ ] Confirm the widget reports an out-of-date snapshot after local midnight if no new export was imported.
- [ ] Import a fresh snapshot and confirm it appears on the next render.
- [ ] Record the actual refresh delay; iOS may defer or coalesce widget updates.

Record iPhone model, iOS version, Scriptable version, widget family and observed result for each device test. Do not describe the integration as device-verified until these checks have been completed on physical hardware.
