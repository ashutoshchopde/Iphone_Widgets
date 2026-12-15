# Setup Guide

## 1. Install Scriptable
Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) and open it once.

## 2. Add the Scripts (choose ONE method)

**Method A — iCloud Drive drop-in (recommended; no copy-paste):**
Follow [INSTALLATION.md](INSTALLATION.md). Download both JavaScript files and save them
into **iCloud Drive → Scriptable**. They appear in Scriptable automatically.

**Method B — Copy-paste:**
In Scriptable, tap **+**, name the script **QuoteWidget**, paste the file's contents,
tap Done. Repeat for **ImportQuotes**. Names must match exactly (automations reference them).

**If iCloud Drive is not available:**
Use Method B. Scriptable's add-script URL scheme opens the add-script interface;
it does not import remote source code on its own.

## 3. Prepare Your Quotes
Keep your master list in the **Notes** app, one quote per line.
See [FORMATTING.md](FORMATTING.md) for rules and an AI prompt that converts messy lists.
Tip: start with [quotes/quotes.sample.txt](../quotes/quotes.sample.txt).

## 4. Import
- **Clipboard:** select all in Notes → Copy → run **ImportQuotes** in Scriptable.
- **Share sheet:** select text in Notes → Share → Scriptable → **ImportQuotes**.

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
