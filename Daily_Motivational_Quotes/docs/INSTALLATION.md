# Install on iPhone — no copy-paste

This method imports the actual JavaScript files through iCloud Drive. It does not
run a downloader, Shortcut, or remote installer with permission to execute code.

## Before you start
- Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188).
- Open Scriptable once so it can create its iCloud Drive folder.
- Enable iCloud Drive for Scriptable if iOS asks.

## Download the scripts
Open each link on your iPhone:

1. [Download QuoteWidget.js](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/scripts/QuoteWidget.js)
2. [Download ImportQuotes.js](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/scripts/ImportQuotes.js)

When iOS displays the file, use **Share → Save to Files**. Save both files in
**iCloud Drive → Scriptable**. If the browser displays source text instead of a
download prompt, use the Share button and choose **Save to Files**; do not paste
the source into a Shortcut or run it as a web script.

## Open in Scriptable
1. Open Scriptable.
2. Confirm that **QuoteWidget** and **ImportQuotes** appear in the script list.
3. If they do not appear, open Files and verify both files are directly inside
   the Scriptable folder (not inside Downloads or a nested folder), then reopen Scriptable.
4. Run **ImportQuotes** once to import your quotes, then add a Scriptable widget
   and select **QuoteWidget**.

Continue with [Setup Guide](SETUP.md) for quote import, widget placement, and automations.

## Updating
Download the replacement script files from the same links and save them over the
existing files in **iCloud Drive → Scriptable**. Before replacing, keep a copy of
any locally modified script. Your quote collection is stored separately as
quotes.txt in Scriptable's local documents and is not part of these downloads;
the installer does not touch it.

## Security and limitations
- These links point to the repository's current main branch. Review the source
  before importing; a future repository change changes what the links serve.
- The scripts execute with Scriptable's app permissions. Only import code you trust.
- No script is silently installed or executed by opening a link.
- Scriptable's add-script URL scheme opens its add-script flow; it is
  not a remote-code installation endpoint.
- This iCloud Drive workflow requires Scriptable's iCloud folder to be enabled.
  If you use local-only storage, use the copy-paste method in [SETUP.md](SETUP.md).

## Device verification
This workflow still needs a real-iPhone check across the target iOS version and
Scriptable version. See [DEVICE_TESTING.md](DEVICE_TESTING.md).
