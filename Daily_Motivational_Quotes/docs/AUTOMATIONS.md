# Auto-Refresh Automations

iOS restricts silent background widget updates to protect battery. These triggers
are the reliable, offline-friendly options. All use the built-in **Shortcuts** app.

## Base Recipe
1. Shortcuts → **Automation** → **New Automation** → pick a trigger (below).
2. Set **Run Immediately** (not "Notify When Run").
3. Add action: search **Scriptable** → **Run Script** → Script: `QuoteWidget`.
4. If present, turn **OFF "Show When Run"** so it executes silently.

## Recommended Triggers
| Trigger | Setup | Effect |
|---|---|---|
| Time of Day | 8:00 AM (repeat daily) | Morning quote |
| Time of Day | Add more: 12 PM, 6 PM | Interval refreshes |
| App | "is Opened" → e.g. Instagram | Quote when you open a distracting app |
| Charger | "Is Connected" | Fresh quote when you plug in |
| Focus | e.g. Work "Turns On" | Context-based motivation |

## Notes & Limits
- Time automations fire when the phone is active; iOS may delay them slightly.
- Lock Screen widgets have a stricter update budget than Home Screen ones.
- **Tap-to-refresh always works** — it's the guaranteed fallback.
- `daily` mode in QuoteWidget's CONFIG pairs perfectly with a single morning automation.
