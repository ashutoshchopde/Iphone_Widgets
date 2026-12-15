const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("Daily_Motivational_Quotes/scripts/ImportQuotes.js", "utf8")
  .replace(/\nawait main\(\);\s*Script\.complete\(\);?\s*$/, "\nmain()");

async function runImporter(input, choices = [], initial = "") {
  const files = new Map();
  if (initial !== null) files.set("docs/quotes.txt", initial);
  const alerts = [];
  let choiceIndex = 0;
  class MockAlert {
    constructor() { this.actions = []; this.title = ""; this.message = ""; alerts.push(this); }
    addAction(label) { this.actions.push(label); }
    addCancelAction(label) { this.cancel = label; }
    async presentAlert() { return choices[choiceIndex++] ?? -1; }
  }
  const fm = {
    documentsDirectory: () => "docs",
    joinPath: (base, name) => base + "/" + name,
    fileExists: path => files.has(path),
    readString: path => { if (!files.has(path)) throw new Error("missing file"); return files.get(path); },
    writeString: (path, value) => files.set(path, value),
    remove: path => files.delete(path)
  };
  const context = {
    args: { plainTexts: [input] },
    Pasteboard: { pasteString: () => "" },
    Alert: MockAlert,
    FileManager: { local: () => fm },
    Script: { complete: () => {} },
    console
  };
  await vm.runInNewContext(source, context);
  return { files, alerts };
}

test("divider-only import is rejected and never replaces existing data", async () => {
  const { files, alerts } = await runImporter("---\n===\n***", [], "keep this quote");
  assert.equal(files.get("docs/quotes.txt"), "keep this quote");
  assert.equal(alerts[0].title, "Import rejected");
});

test("valid Replace writes normalized quotes and a backup", async () => {
  const { files, alerts } = await runImporter("1. First quote\n• Second quote", [0], "old quote");
  assert.equal(files.get("docs/quotes.txt"), "First quote\nSecond quote");
  assert.equal(files.get("docs/quotes.txt.bak"), "old quote");
  assert.equal(alerts.at(-1).title, "Imported ✅");
});

test("Append deduplicates existing and incoming quotes", async () => {
  const { files } = await runImporter("Second quote\nThird quote", [1], "First quote\nSecond quote");
  assert.equal(files.get("docs/quotes.txt"), "First quote\nSecond quote\nThird quote");
});

test("oversized quote is rejected before preview", async () => {
  const { files, alerts } = await runImporter("x".repeat(501), [], "preserve me");
  assert.equal(files.get("docs/quotes.txt"), "preserve me");
  assert.equal(alerts[0].title, "Import rejected");
});

test("empty input is rejected without touching the existing collection", async () => {
  const { files, alerts } = await runImporter("   ", [], "preserve me");
  assert.equal(files.get("docs/quotes.txt"), "preserve me");
  assert.equal(alerts[0].title, "Nothing to import");
});
