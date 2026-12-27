const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadScript(path, globals = {}) {
  const source = fs.readFileSync(path, "utf8")
    .replace(/\ntry \{\n  await main\(\);[\s\S]*?finally \{\n  Script\.complete\(\);\n\}\s*$/, "\n")
    .replace(/\nawait main\(\);\s*Script\.complete\(\);?\s*$/, "\n");
  const sandbox = { module: { exports: {} }, ...globals };
  vm.runInNewContext(source, sandbox, { filename: path });
  return { ...sandbox.module.exports, source };
}

const widget = loadScript("Habit_Tracker/scripts/HabitTrackerWidget.js");
const importer = loadScript("Habit_Tracker/scripts/ImportHabitSnapshot.js");

function validSnapshot() {
  return {
    schemaVersion: 1,
    type: "habit-tracker.widget-snapshot",
    generatedAt: "2026-12-27T08:00:00.000Z",
    timeZone: "Asia/Kolkata",
    dateKey: "2026-12-27",
    weekStartKey: "2026-12-21",
    summary: { dailyCompleted: 1, dailyTotal: 2, weeklyCompleted: 2, weeklyTarget: 3 },
    dailyHabits: [
      { name: "Read", color: "#AABBCC", status: "completed" },
      { name: "Walk", color: "#DDEEFF", status: "pending" }
    ],
    weeklyHabits: [{ name: "Exercise", color: "#123456", completed: 2, target: 3 }]
  };
}

test("snapshot importer accept the same snapshot schema and strip unexpected fields", () => {
  const source = validSnapshot();
  source.unexpected = "must not persist";
  source.dailyHabits[0].note = "private";
  const widgetClean = widget.validateSnapshot(source);
  const importerClean = importer.validateSnapshot(source);
  assert.deepEqual(JSON.parse(JSON.stringify(widgetClean)), JSON.parse(JSON.stringify(importerClean)));
  assert.equal(Object.hasOwn(importerClean, "unexpected"), false);
  assert.equal(Object.hasOwn(importerClean.dailyHabits[0], "note"), false);
  assert.equal(importerClean.summary.weeklyCompleted, 2);
});

test("snapshot validation rejects wrong versions, stale field shapes, invalid colors and mismatched totals", () => {
  const wrongVersion = validSnapshot();
  wrongVersion.schemaVersion = 9;
  assert.throws(() => importer.validateSnapshot(wrongVersion), /not a supported/);

  const wrongColor = validSnapshot();
  wrongColor.dailyHabits[0].color = "url(javascript:alert(1))";
  assert.throws(() => importer.validateSnapshot(wrongColor), /failed validation/);

  const wrongTotal = validSnapshot();
  wrongTotal.summary.dailyCompleted = 2;
  assert.throws(() => importer.validateSnapshot(wrongTotal), /totals do not match/);

  const badWeekly = validSnapshot();
  badWeekly.weeklyHabits[0].completed = 4;
  assert.throws(() => widget.validateSnapshot(badWeekly), /failed validation/);

  const tooMany = validSnapshot();
  tooMany.dailyHabits = Array.from({ length: 51 }, (_, index) => ({
    name: "Habit " + index, color: "#123456", status: "pending"
  }));
  tooMany.summary = { dailyCompleted: 0, dailyTotal: 51, weeklyCompleted: 2, weeklyTarget: 3 };
  assert.throws(() => importer.validateSnapshot(tooMany), /exceed the allowed size/);
});

test("importer enforces the file limit using UTF-8 bytes, not JavaScript character count", () => {
  const largeUnicode = "é".repeat(50_001);
  assert.ok(largeUnicode.length < importer.MAX_FILE_LENGTH);
  assert.ok(importer.utf8ByteLength(largeUnicode) > importer.MAX_FILE_LENGTH);
  assert.throws(() => importer.validateSnapshot({ ...validSnapshot(), generatedAt: "x".repeat(41) }), /date information is invalid/);
});

test("snapshot importer accepts decoded file URL3 and rejects external schemes", () => {
  assert.equal(importer.pathFromFileURL("file:///private/var/mobile/My%20Snapshot.json"),
    "/private/var/mobile/My Snapshot.json");
  assert.throws(() => importer.pathFromFileURL("https://example.invalid/snapshot.json"), /invalid/);
  assert.throws(() => importer.pathFromFileURL("file://" + "x".repeat(4100)), /invalid/);
});

function fakeFileManager(initial = {}, failDestinationWriteOnce = false) {
  const files = new Map(Object.entries(initial));
  let failed = false;
  return {
    files,
    documentsDirectory: () => "documents",
    joinPath: (base, name) => base + "/" + name,
    fileExists: path => files.has(path),
    readString: path => {
      if (!files.has(path)) throw new Error("File not found: " + path);
      return files.get(path);
    },
    writeString: (path, value) => {
      if (failDestinationWriteOnce && path === "documents/habit-tracker-widget.json" && !failed) {
        failed = true;
        files.set(path, value.slice(0, Math.max(1, Math.floor(value.length / 2))));
        throw new Error("simulated write failure");
      }
      files.set(path, value);
    },
    remove: path => files.delete(path)
  };
}

test("snapshot import uses a verified temporary file and retains a verified previous snapshot", () => {
  const fm = fakeFileManager({ "documents/habit-tracker-widget.json": "previous snapshot" });
  const next = JSON.stringify(validSnapshot());
  const result = importer.writeSnapshotAtomically(fm, importer.FILE_NAME, next);
  assert.equal(fm.files.get("documents/habit-tracker-widget.json"), next);
  assert.equal(fm.files.get("documents/habit-tracker-widget.json.bak"), "previous snapshot");
  assert.equal(result.backup, "documents/habit-tracker-widget.json.bak");
  assert.equal(fm.files.has("documents/habit-tracker-widget.json.installing"), false);
});

test("partial destination write rolls back to the previous snapshot", () => {
  const fm = fakeFileManager({ "documents/habit-tracker-widget.json": "original snapshot" }, true);
  assert.throws(
    () => importer.writeSnapshotAtomically(fm, importer.FILE_NAME, JSON.stringify(validSnapshot())),
    /previous snapshot was restored/
  );
  assert.equal(fm.files.get("documents/habit-tracker-widget.json"), "original snapshot");
  assert.equal(fm.files.get("documents/habit-tracker-widget.json.bak"), "original snapshot");
  assert.equal(fm.files.has("documents/habit-tracker-widget.json.installing"), false);
});

test("snapshot import failure without an original file removes a partial destination", () => {
  const fm = fakeFileManager({}, true);
  assert.throws(
    () => importer.writeSnapshotAtomically(fm, importer.FILE_NAME, JSON.stringify(validSnapshot())),
    /previous snapshot was restored/
  );
  assert.equal(fm.files.has("documents/habit-tracker-widget.json"), false);
});

test("widget renderer is a pure local reader and makes no outbound network calls", () => {
  assert.doesNotMatch(widget.source, /new Request\s*\(|fetch\s*\(|URLSession|icloud/i);
  assert.doesNotMatch(widget.source, /writeString\s*\(/);
  assert.ok(widget.source.includes("FileManager.local()"));
  assert.match(widget.source, /snapshot\.dateKey !== localDateKey\(now\)/);
});


function createPreviewRuntime(configValues) {
  const calls = { previews: 0, widgets: 0, alerts: [] };
  class MockColor { constructor(value) { this.value = value; } }
  const textItem = () => {
    let assignedColor = null;
    return {
      font: null, minimumScaleFactor: 1, lineLimit: null,
      get textColor() { return assignedColor; },
      set textColor(value) {
        if (!(value instanceof MockColor)) throw new TypeError("textColor requires a Color");
        assignedColor = value;
      },
      centerAlignText() {}
    };
  };
  const widget = {
    addText: () => textItem(),
    addSpacer() {},
    addStack: () => ({ centerAlignContent() {}, addText: () => textItem(), addSpacer() {} }),
    presentMedium: async () => { calls.previews++; },
    backgroundColor: null,
    url: null,
    refreshAfterDate: null
  };
  class MockAlert {
    constructor() { this.title = ""; this.message = ""; this.actions = []; calls.alerts.push(this); }
    addAction(label) { this.actions.push(label); }
    async presentAlert() { return 0; }
  }
  const globals = {
    config: configValues,
    FileManager: { local: () => ({
      documentsDirectory: () => "docs",
      joinPath: (base, name) => base + "/" + name,
      fileExists: () => false,
      readString: () => { throw new Error("unexpected read"); }
    }) },
    Device: { isUsingDarkAppearance: () => false },
    ListWidget: function () { calls.widgets++; return widget; },
    Color: MockColor,
    Font: {
      semiboldSystemFont: size => ({ size, weight: "semibold" }),
      systemFont: size => ({ size, weight: "regular" }),
      boldSystemFont: size => ({ size, weight: "bold" })
    },
    Alert: MockAlert,
    Script: { setWidget: () => { calls.setWidget = (calls.setWidget || 0) + 1; }, complete() {} },
    console
  };
  return { globals, calls };
}

test("manual URL-scheme launch always presents a preview, including legacy Home Screen launch context", async () => {
  const runtime = createPreviewRuntime({
    runsInWidget: false,
    runsFromHomeScreen: true,
    widgetFamily: null
  });
  const loaded = loadScript("Habit_Tracker/scripts/HabitTrackerWidget.js", runtime.globals);
  await loaded.main();
  assert.equal(runtime.calls.widgets, 1);
  assert.equal(runtime.calls.previews, 1);
  assert.equal(runtime.calls.setWidget || 0, 0);
});

test("actual widget execution sets the widget without presenting an in-app preview", async () => {
  const runtime = createPreviewRuntime({
    runsInWidget: true,
    runsFromHomeScreen: false,
    widgetFamily: "medium"
  });
  const loaded = loadScript("Habit_Tracker/scripts/HabitTrackerWidget.js", runtime.globals);
  await loaded.main();
  assert.equal(runtime.calls.widgets, 1);
  assert.equal(runtime.calls.setWidget, 1);
  assert.equal(runtime.calls.previews, 0);
});


test("widget renderer assigns native Color objects to every text color property", () => {
  const runtime = createPreviewRuntime({
    runsInWidget: true,
    runsFromHomeScreen: false,
    widgetFamily: "medium"
  });
  const loaded = loadScript("Habit_Tracker/scripts/HabitTrackerWidget.js", runtime.globals);
  const now = new Date(2026, 11, 27, 12, 0, 0);
  assert.doesNotThrow(() => loaded.renderWidget(validSnapshot(), "ready", "medium", now));
});

test("updated timestamp uses the supported locale time formatter", () => {
  assert.equal(typeof widget.safeUpdatedTime("2026-12-27T08:00:00.000Z"), "string");
  assert.notEqual(widget.safeUpdatedTime("2026-12-27T08:00:00.000Z"), "");
});
