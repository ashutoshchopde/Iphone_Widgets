# Setup Guide

## 1. Install Scriptable
Free on the App Store. Open it once so it creates its folders.

## 2. Add the Scripts (choose ONE method)

**Method A — Drop-in (easiest):**
Download `QuoteWidget.js` and `ImportQuotes.js` from this repo. In the Files app,
save/move them into **iCloud Drive → Scriptable**. They appear in the Scriptable
app automatically. (If you use local script storage, use Method B.)

**Method B — Copy-paste:**
In Scriptable, tap **+**, name the script `QuoteWidget`, paste the file's contents,
tap Done. Repeat for `ImportQuotes`. Names must match exactly (automations reference them).

**Enable share-sheet import (recommended):**
Open `ImportQuotes` settings → **Share Sheet Inputs** → enable **Text**.

## 3. Prepare Your Quotes
Keep your master list in the **Notes** app, one quote per line.
See [FORMATTING.md](FORMATTING.md) for rules and an AI prompt that converts messy lists.
Tip: start with `quotes/quotes.sample.txt` from this repo.

## 4. Import
- **Clipboard:** select all in Notes → Copy → run `ImportQuotes` in Scriptable.
- **Share sheet:** select text in Notes → Share → Scriptable → `ImportQuotes`.

Check the preview (FIRST/LAST lines), then choose **Replace** (fresh start) or
**Append** (add to existing). The confirmation shows your total count.

## 5. Add the Widgets
**Home Screen:** long-press empty space → **+** → Scriptable → pick size →
Add → long-press the widget → Edit Widget → Script: **QuoteWidget**.

**Lock Screen:** wake phone → long-press Lock Screen → Customize → Lock Screen →
tap the widget area below the clock → Scriptable → pick a slot → select **QuoteWidget**.

## 6. Refresh
- **Tap the widget** anytime for a new quote.
- Set up [automations](AUTOMATIONS.md) for hands-free refreshes.

## 7. Updating Quotes Later
Edit your Note → copy/share → run ImportQuotes → Replace. Done.
