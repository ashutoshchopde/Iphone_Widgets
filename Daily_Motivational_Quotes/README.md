# ✨ Daily Motivational Quotes

Display your own quotes on your **Home Screen and Lock Screen** — 100% offline,
auto-refreshing, powered by [Scriptable](https://scriptable.app).

[← Back to all widgets](../README.md)

## Features
- Random, daily, or sequential quote modes + no-repeat protection
- Home Screen + Lock Screen widgets with auto-scaled fonts
- Author attribution styled automatically (Quote — Author)
- Smart importer: cleans messy text, dedupes, Replace/Append, code-clipboard warning
- Import via clipboard **or** the Notes share sheet
- Auto-refresh via Shortcuts automations; tap any widget to refresh instantly

## 🚀 Quick Start — no copy-paste required
1. Install and open [Scriptable](https://apps.apple.com/app/scriptable/id1405459188).
2. In the iPhone Files app, download the two scripts using the links below.
3. Save/move both files into **iCloud Drive → Scriptable**.
4. Open Scriptable; the scripts should appear in its script list.
5. Follow the [installation guide](docs/INSTALLATION.md) to configure the widget.

- [Download QuoteWidget.js](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/scripts/QuoteWidget.js)
- [Download ImportQuotes.js](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/scripts/ImportQuotes.js)

If you do not use iCloud Drive for Scriptable, use the [alternative setup instructions](docs/SETUP.md).

## 🔄 How It Works
~~~mermaid
flowchart LR
  A[Notes app<br/>your quotes] -->|copy or share| B[ImportQuotes.js<br/>clean + preview]
  B -->|writes| C[(quotes.txt<br/>local app storage)]
  C --> D[QuoteWidget.js]
  D --> E[Home Screen]
  D --> F[Lock Screen]
  G[Shortcuts automations] -->|runs| D
  H[Tap widget] -->|runs| D
~~~

> **Why an importer?** Scriptable's local storage isn't visible in the Files app.
> ImportQuotes bridges Notes → widget storage, with a preview so you always know
> what you're importing.

## ⚠️ Honest Note on Auto-Refresh
iOS doesn't allow silent background widget updates on a fixed timer (battery policy).
This project uses the best available triggers: Shortcuts automations (time, app-open,
charger, Focus) and tap-to-refresh. Details: [Automations](docs/AUTOMATIONS.md).

## 📁 Contents
| Path | Purpose |
|---|---|
| [scripts/QuoteWidget.js](scripts/QuoteWidget.js) | The widget script |
| [scripts/ImportQuotes.js](scripts/ImportQuotes.js) | Quote importer |
| [quotes/quotes.sample.txt](quotes/quotes.sample.txt) | 20 photography & motivation quotes |
| [docs/INSTALLATION.md](docs/INSTALLATION.md) | No-copy-paste installation |
| [docs/](docs/) | Setup, automations, formatting, troubleshooting |

## 🩺 Something Wrong?
See [Troubleshooting](docs/TROUBLESHOOTING.md) — it covers every real issue
encountered while building this (including the famous "importer imported itself" bug 😄).

## 📄 License
MIT — see [LICENSE](../LICENSE).
