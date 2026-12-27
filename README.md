# 📱 iPhone Widgets

A collection of **offline-first widgets** for iPhone, built with the free
[Scriptable](https://scriptable.app) app and Apple Shortcuts.
No subscriptions. No APIs. No internet required for normal widget use — your data stays on your device.

## 📦 Projects

| Project | Description | Status |
|---|---|---|
| [Daily Motivational Quotes](Daily_Motivational_Quotes/) | Your own quotes on the Home & Lock Screen, auto-refreshing, 100% offline | ✅ Ready |
| [Habit Tracker Widget](Habit_Tracker/) | Read-only Home/Lock Screen progress from a manually imported local snapshot | ✅ Ready |

## 🧰 Shared Requirements
- iPhone on iOS 16+ (for Lock Screen widgets)
- [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) — free
- **Shortcuts** — built into iOS

Each project folder is self-contained: scripts, sample data, and its own setup guide.

## 🚀 Install directly in Scriptable

A small setup helper is imported once. After that, the install buttons open Scriptable,
download the approved scripts, and add them to your Scriptable library.

**One-time setup — import the installer package:**

[![Step 1 — Add installer to Scriptable](https://img.shields.io/badge/1_Add_installer_to_Scriptable-Download_%26_Share-blue?logo=apple)](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/install/InstallWidgets.scriptable)

On iPhone, download the package, then use **Share → Scriptable**. The helper appears
in Scriptable as **InstallWidgets**.

**After that — one-tap install / update:**

[![Install both widget scripts](https://img.shields.io/badge/2_Install_both_scripts-Open_in_Scriptable-brightgreen?logo=apple)](https://open.scriptable.app/run/InstallWidgets?target=all)

Or install one at a time: [QuoteWidget](https://open.scriptable.app/run/InstallWidgets?target=QuoteWidget.js) · [ImportQuotes](https://open.scriptable.app/run/InstallWidgets?target=ImportQuotes.js).

**Habit Tracker widget:** [Install Habit Tracker scripts](https://open.scriptable.app/run/InstallWidgets?target=habit-tracker). First export a read-only snapshot from Habit Tracker **Settings → Data & Backup → Export Widget Snapshot**, then share it to `ImportHabitSnapshot` in Scriptable. See the [Habit Tracker widget setup](Habit_Tracker/).

See the [installation guide](Daily_Motivational_Quotes/docs/INSTALLATION.md) for screenshots-free steps,
troubleshooting, and the security model.

The installer downloads only the fixed, allowlisted scripts for the selected project over HTTPS,
validates response URLs, size and source markers, asks before installing, and backs up any existing
script before replacement. The Habit Tracker snapshot is imported separately and is never modified by the installer.

## 🗺️ Roadmap
- [ ] Photography companion widgets (exposure cheat sheet, composition reminders)
- [x] Habit tracker widget
- [x] Direct Scriptable installer

## 🤝 Contributing
Issues and PRs welcome — new widget projects, sample data packs, automation recipes.
Please keep each project self-contained in its own folder with a README.

## 📄 License
MIT — see [LICENSE](LICENSE). Applies to all projects in this repository.
