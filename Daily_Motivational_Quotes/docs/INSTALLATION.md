# Direct Scriptable Installation

This provides a one-time helper import followed by direct install buttons.

## Requirements
- iPhone with [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) installed.
- Internet access during installation. The widget itself remains offline-first.

## Step 1 — Import the helper once
Download the [InstallWidgets.scriptable package](https://raw.githubusercontent.com/ashutoshchopde/Iphone_Widgets/main/Daily_Motivational_Quotes/install/InstallWidgets.scriptable) on your iPhone.

In Files, open the downloaded package and choose **Share → Scriptable**. If Scriptable
is not shown, open the share-sheet More menu and enable it. The helper should appear
in the Scriptable library as **InstallWidgets**.

The `.scriptable` package contains the helper script and its display metadata. This
is a one-time step required because Scriptable's official URL scheme runs scripts
that already exist in the Scriptable library; it does not fetch arbitrary source
code from the web by itself.

## Step 2 — Use the install buttons
Tap one of these links on your iPhone:

- **Install both scripts:** [Open Installer in Scriptable](https://open.scriptable.app/run/InstallWidgets?target=all)
- **Widget only:** [Install QuoteWidget](https://open.scriptable.app/run/InstallWidgets?target=QuoteWidget.js)
- **Importer only:** [Install ImportQuotes](https://open.scriptable.app/run/InstallWidgets?target=ImportQuotes.js)

The link opens Scriptable and runs the already-installed helper. Scriptable's
universal links are intended to be opened from another app. On iPhone, opening
the button from the GitHub app, Messages, or Notes is the most reliable handoff.
If you need the custom URL scheme directly, use this inside an iOS app that can
launch app links: `scriptable:///run/InstallWidgets?target=all`.

## What the installer does
1. Shows a confirmation before downloading.
2. Downloads only the hard-coded QuoteWidget.js and ImportQuotes.js project URLs.
3. Requires HTTP 200, the expected final raw-GitHub URL, known source markers,
   and a reasonable file size.
4. Downloads and validates all selected files before writing any of them.
5. Writes a temporary copy and verifies it before installation.
6. If a script already exists, makes a timestamped backup before replacement.
   If the write fails, it attempts to restore the original.
7. Offers to open **QuoteWidget** in Scriptable after installation.

The installer does not accept arbitrary download URLs from query parameters and
does not read, modify, or replace your `quotes.txt` collection.

## Updating later
Use the same install button. Existing scripts are backed up before replacement.
Your quote collection and widget state are separate from the script files.

## Manual alternative
If you do not want to import the helper, use [SETUP.md](SETUP.md) for the iCloud
Drive drop-in or copy-paste method.

## Security and platform limitations
- The helper itself must be imported once using the iOS share sheet. Scriptable's
  official `/add` URL opens the add-script interface but is not a remote-code importer.
- The install buttons work only after **InstallWidgets** exists in Scriptable.
- The helper downloads from fixed HTTPS URLs under this project’s GitHub account.
  It checks response status, redirect destination, file size, and expected markers.
  These checks catch common delivery mistakes; they are not a cryptographic signature.
  Review the repository source before importing and running the helper.
- The downloaded scripts run with Scriptable's permissions. Do not install modified
  copies from untrusted forks.
- This flow has not yet been verified on a physical iPhone. Confirm the helper import,
  app-link handoff, storage location, backups, and script opening on your iOS/Scriptable
  versions. Track the manual checks in [DEVICE_TESTING.md](DEVICE_TESTING.md).
