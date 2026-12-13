# Troubleshooting

Real issues encountered while building this project, and their fixes.

| Symptom | Cause | Fix |
|---|---|---|
| "File not found" on widget | FileManager.local() storage is not visible in the Files app; or file saved to the wrong Scriptable folder (iCloud Drive vs On My iPhone) | Use ImportQuotes — it always writes to the exact path the widget reads |
| Widget shows `let lines =` or other code | Clipboard held the script code when importing (the importer imported itself!) | Copy your actual quotes, re-import. The preview + code warning now catches this |
| `Quotes loaded: 3` but you added more | You're reading the auto-created starter file | Run ImportQuotes with your quotes → Replace |
| File named `quotes.txt.txt` | Hidden double extension from a save dialog | Rename, or just use ImportQuotes |
| Widget shows an old quote | iOS caches widgets aggressively | Tap the widget to force a refresh |
| Long quote cut off on Lock Screen | Lock Screen widgets are small | Keep lock-screen quotes under ~120 chars; font auto-scales but space is limited |
| Automation didn't run | "Notify When Run" enabled, or "Show When Run" on | Set Run Immediately; turn off Show When Run; see AUTOMATIONS.md |
| Headers appear as quotes | Every non-blank line is treated as a quote | Follow FORMATTING.md |

## Verifying It Works
Run QuoteWidget in the Scriptable app and check the console:
`Quotes loaded: 20 | mode: random | showing #7`
The count should match your imported total.
