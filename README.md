# 📱 iPhone Widgets

A collection of **offline-first widgets** for iPhone, built with the free
[Scriptable](https://scriptable.app) app and Apple Shortcuts.
No subscriptions. No APIs. No internet required for normal widget use — your data stays on your device.

## 📦 Projects

| Project | Description | Status |
|---|---|---|
| [Daily Motivational Quotes](Daily_Motivational_Quotes/) | Your own quotes on the Home & Lock Screen, auto-refreshing, 100% offline | ✅ Ready |

## 🧰 Shared Requirements
- iPhone on iOS 16+ (for Lock Screen widgets)
- [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) — free
- **Shortcuts** — built into iOS

Each project folder is self-contained: scripts, sample data, and its own setup guide.

## 🚀 Install without copy-pasting
For Daily Motivational Quotes, download the JavaScript files and save them into
**Files → iCloud Drive → Scriptable**. They appear in Scriptable automatically.
Use the [step-by-step installation guide](Daily_Motivational_Quotes/docs/INSTALLATION.md).

- [Download QuoteWidget.js](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/scripts/QuoteWidget.js)
- [Download ImportQuotes.js](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/scripts/ImportQuotes.js)

This is a direct file import, not a remote code installer. Review the source before
running it. Scriptable's add-script URL opens its add-script flow; it does
not securely fetch and install arbitrary repository code by itself.

## 🗺️ Roadmap
- [ ] Photography companion widgets (exposure cheat sheet, composition reminders)
- [ ] Habit tracker widget
- [x] No-copy-paste Scriptable installation guide

## 🤝 Contributing
Issues and PRs welcome — new widget projects, sample data packs, automation recipes.
Please keep each project self-contained in its own folder with a README.

## 📄 License
MIT — see [LICENSE](LICENSE). Applies to all projects in this repository.
