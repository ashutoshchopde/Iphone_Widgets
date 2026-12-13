// ============================================================
// ImportQuotes — bring quotes into QuoteWidget's local storage.
// Source: clipboard, OR Notes share sheet (enable in script
// settings: Share Sheet Inputs → Text).
// Cleans formatting, previews, offers Replace / Append.
// ============================================================

const FILE_NAME = "quotes.txt";

// ---- Get input: share sheet first, then clipboard ----
let raw = (args.plainTexts && args.plainTexts.length)
  ? args.plainTexts.join("\n")
  : Pasteboard.pasteString();

const alert = new Alert();
if (!raw || raw.trim().length === 0) {
  alert.title = "Nothing to import";
  alert.message = "Copy your quotes (one per line) or share text from Notes, then run again.";
  alert.addAction("OK");
  await alert.presentAlert();
  Script.complete();
}

// ---- Clean: dividers, numbering, bullets, wrapping quotes, dupes ----
function clean(text) {
  const pairs = [['"','"'], ["'","'"], ["\u201C","\u201D"], ["\u2018","\u2019"]];
  let lines = text.split("\n").map(l => l.trim())
    .filter(l => l.length > 0)
    .filter(l => !/^[-=*_#~\s]{3,}$/.test(l))          // divider/header rules
    .map(l => l.replace(/^(\d+[.)]|[-•*])\s+/, ""))     // "1." "2)" "-" "•"
    .map(l => {
      for (const [a, b] of pairs)
        if (l.length > 1 && l.startsWith(a) && l.endsWith(b))
          return l.slice(1, -1).trim();
      return l;
    })
    .filter(l => l.length > 0);
  return [...new Set(lines)];                          // dedupe, keep order
}

const incoming = clean(raw);
const fm = FileManager.local();
const path = fm.joinPath(fm.documentsDirectory(), FILE_NAME);
let existing = [];
try {
  existing = fm.readString(path).split("\n").map(l => l.trim()).filter(Boolean);
} catch (e) {}

// ---- Warn if clipboard looks like code (yes, this really happens) ----
const looksLikeCode = incoming.some(l => /\b(const|let|var|function)\b.*[=({;]/.test(l));
const preview = new Alert();
preview.title = "Import " + incoming.length + " quotes?";
preview.message =
  (looksLikeCode ? "⚠️ This looks like CODE, not quotes!\n\n" : "") +
  "FIRST: " + incoming[0] + "\n\nLAST: " + incoming[incoming.length - 1] +
  "\n\nExisting file: " + existing.length + " quotes.";
preview.addAction("Replace");
preview.addAction("Append");
preview.addCancelAction("Cancel");
const choice = await preview.presentAlert();

if (choice === -1) { Script.complete(); }

const final = choice === 0
  ? incoming
  : [...new Set([...existing, ...incoming])];

fm.writeString(path, final.join("\n"));

const done = new Alert();
done.title = "Imported ✅";
done.message = final.length + " quotes saved (" +
  (choice === 0 ? "replaced" : "appended") + "). Tap your widget to see one.";
done.addAction("Done");
await done.presentAlert();
Script.complete();
