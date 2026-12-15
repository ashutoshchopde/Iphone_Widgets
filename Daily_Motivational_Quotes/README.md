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

## 🚀 Install in Scriptable

### One-time setup
Import the installer helper package once:

[![Add installer to Scriptable](https://img.shields.io/badge/Step_1-Add_installer_to_Scriptable-blue?logo=apple)](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/install/InstallWidgets.scriptable)

On iPhone, download the package, then use **Share → Scriptable**. It appears in the
Scriptable library as **InstallWidgets**.

### Direct install buttons
After the helper is installed, tap a button to open Scriptable and install the scripts:

[![Install both scripts](https://img.shields.io/badge/Install_both_scripts-Open_Scriptable-brightgreen?logo=apple)](https://open.scriptable.app/run/InstallWidgets?target=all)

[Install QuoteWidget only](https://open.scriptable.app/run/InstallWidgets?target=QuoteWidget.js) · [Install ImportQuotes only](https://open.scriptable.app/run/InstallWidgets?target=ImportQuotes.js)

The installer asks before downloading. If a script already exists, it creates a
backup before replacing it. It does not access or overwrite your `quotes.txt` data.

See [INSTALLATION.md](docs/INSTALLATION.md) for the complete flow and troubleshooting.
If you prefer not to use the installer, [manual iCloud / copy-paste setup](docs/SETUP.md) remains available.

## 🔄 How It Works
~~~mermaid
flowchart LR
  A[Install button] --> B[InstallWidgets helper]
  B -->|HTTPS download + validation| C[Scriptable script folder]
  C --> D[QuoteWidget.js]
  C --> E[ImportQuotes.js]
  D --> F[Home Screen / Lock Screen]
  E --> G[(quotes.txt)]
~~~

## ⚠️ Honest Note on Auto-Refresh
iOS doesn't allow silent background widget updates on a fixed timer (battery policy).
This project uses the best available triggers: Shortcuts automations (time, app-open,
charger, Focus) and tap-to-refresh. Details: [Automations](docs/AUTOMATIONS.md).

## 📁 Contents
| Path | Purpose |
|---|---|
| [scripts/QuoteWidget.js](scripts/QuoteWidget.js) | The widget script |
| [scripts/ImportQuotes.js](scripts/ImportQuotes.js) | Quote importer |
| [scripts/InstallWidgets.js](scripts/InstallWidgets.js) | Installer helper source |
| [install/InstallWidgets.scriptable](install/InstallWidgets.scriptable) | One-time Scriptable import package |
| [quotes/quotes.sample.txt](quotes/quotes.sample.txt) | 20 photography & motivation quotes |
| [docs/INSTALLATION.md](docs/INSTALLATION.md) | Direct install guide |
| [docs/](docs/) | Setup, automations, formatting, troubleshooting |

## 🩺 Something Wrong?
See [Troubleshooting](docs/TROUBLESHOOTING.md) — it covers every real issue
encountered while building this (including the famous "importer imported itself" bug 😄).

## 📄 License
MIT — see [LICENSE](../LICENSE).
