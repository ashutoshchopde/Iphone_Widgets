// ============================================================
// ImportQuotes — validated, offline-first quote import for Scriptable.
// Accepts clipboard text or Notes share-sheet text.
// ============================================================

const FILE_NAME = "quotes.txt";
const MAX_QUOTES = 5000;
const MAX_QUOTE_LENGTH = 500;

function clean(text) {
  if (typeof text !== "string") return [];
  const pairs = [['"', '"'], ["'", "'"], ["\u201C", "\u201D"], ["\u2018", "\u2019"]];
  const lines = text.split(/\r?\n/).map(line => line.trim())
    .filter(line => line.length > 0)
    .filter(line => !/^[-=*_#~\s]{3,}$/.test(line))
    .map(line => line.replace(/^(\d+[.)]|[-•*])\s+/, ""))
    .map(line => {
      for (const [open, close] of pairs) {
        if (line.length > 1 && line.startsWith(open) && line.endsWith(close)) {
          return line.slice(1, -1).trim();
        }
      }
      return line;
    })
    .filter(line => line.length > 0);
  return [...new Set(lines)];
}

function validateQuotes(quotes) {
  const rejected = [];
  const accepted = [];
  quotes.forEach((quote, index) => {
    if (typeof quote !== "string" || quote.trim().length === 0) {
      rejected.push({ index: index + 1, reason: "empty" });
    } else if (quote.length > MAX_QUOTE_LENGTH) {
      rejected.push({ index: index + 1, reason: "too-long" });
    } else {
      accepted.push(quote.trim());
    }
  });
  if (accepted.length > MAX_QUOTES) {
    throw new Error("Import exceeds the limit of " + MAX_QUOTES + " unique quotes.");
  }
  if (rejected.length) {
    throw new Error(rejected.length + " quote(s) were rejected (empty or over " +
      MAX_QUOTE_LENGTH + " characters). Shorten or remove them and retry.");
  }
  if (accepted.length === 0) {
    throw new Error("No valid quotes found. Add at least one non-empty quote.");
  }
  return [...new Set(accepted)];
}

async function main() {
  const alert = new Alert();
  let raw = "";
  try {
    raw = (args.plainTexts && args.plainTexts.length)
      ? args.plainTexts.join("\n")
      : (Pasteboard.pasteString() || "");
  } catch (error) {
    raw = "";
  }

  if (!raw.trim()) {
    alert.title = "Nothing to import";
    alert.message = "Copy quotes (one per line) or share text from Notes, then run again.";
    alert.addAction("OK");
    await alert.presentAlert();
    return;
  }

  let incoming;
  try {
    incoming = validateQuotes(clean(raw));
  } catch (error) {
    alert.title = "Import rejected";
    alert.message = error.message;
    alert.addAction("OK");
    await alert.presentAlert();
    return;
  }

  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), FILE_NAME);
  let existing = [];
  if (fm.fileExists(path)) {
    try {
      existing = clean(fm.readString(path));
    } catch (error) {
      alert.title = "Existing quotes unavailable";
      alert.message = "The current file could not be read. No changes were made. " + error;
      alert.addAction("OK");
      await alert.presentAlert();
      return;
    }
  }

  const looksLikeCode = incoming.some(line => /\b(const|let|var|function)\b.*[=({;]/.test(line));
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
  if (choice !== 0 && choice !== 1) return;

  const finalQuotes = choice === 0
    ? incoming
    : [...new Set([...existing, ...incoming])];
  if (finalQuotes.length === 0 || finalQuotes.length > MAX_QUOTES) {
    alert.title = "Import rejected";
    alert.message = "The resulting collection must contain 1–" + MAX_QUOTES + " quotes.";
    alert.addAction("OK");
    await alert.presentAlert();
    return;
  }

  const output = finalQuotes.join("\n");
  const tempPath = fm.joinPath(fm.documentsDirectory(), FILE_NAME + ".tmp");
  const backupPath = fm.joinPath(fm.documentsDirectory(), FILE_NAME + ".bak");
  try {
    fm.writeString(tempPath, output);
    if (!fm.fileExists(tempPath) || fm.readString(tempPath) !== output) {
      throw new Error("Temporary file verification failed.");
    }

    const hadOriginal = fm.fileExists(path);
    const originalContent = hadOriginal ? fm.readString(path) : null;
    if (hadOriginal) {
      fm.writeString(backupPath, originalContent);
      if (fm.readString(backupPath) !== originalContent) {
        throw new Error("Backup verification failed; the original quotes were left unchanged.");
      }
    }

    try {
      fm.writeString(path, fm.readString(tempPath));
      if (fm.readString(path) !== output) {
        throw new Error("Saved file verification failed.");
      }
    } catch (writeError) {
      // A write can fail after truncating the destination. Always attempt rollback.
      try {
        if (hadOriginal) {
          fm.writeString(path, originalContent);
          if (fm.readString(path) !== originalContent) {
            throw new Error("Restored content did not match the original.");
          }
        } else if (fm.fileExists(path)) {
          fm.remove(path);
        }
      } catch (restoreError) {
        throw new Error("Save failed and automatic rollback also failed. Preserve " +
          backupPath + " for manual recovery. Save error: " + writeError.message +
          ". Rollback error: " + restoreError.message);
      }
      throw new Error("Save failed; the previous quote collection was restored. " + writeError.message);
    }
    fm.remove(tempPath);
  } catch (error) {
    alert.title = "Import failed";
    alert.message = "Quotes were not confirmed as saved. " + error.message;
    alert.addAction("OK");
    await alert.presentAlert();
    return;
  }

  const done = new Alert();
  done.title = "Imported ✅";
  done.message = finalQuotes.length + " quotes saved (" +
    (choice === 0 ? "replaced" : "appended") + ").\n" +
    "Added: " + (finalQuotes.length - existing.length) +
    " | Existing: " + existing.length + ". Tap your widget to refresh.";
  done.addAction("Done");
  await done.presentAlert();
}

await main();
Script.complete();
