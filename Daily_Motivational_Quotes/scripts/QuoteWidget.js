// ============================================================
// QuoteWidget — offline quote widget for Scriptable (iOS)
// Reads quotes.txt (one quote per line) from local app storage.
// Pair with ImportQuotes.js to manage your quotes.
// ============================================================

// ---------------- CONFIG (edit freely) ----------------
const CONFIG = {
  fileName: "quotes.txt",
  mode: "random",        // "random" | "daily" | "sequential"
  avoidRepeat: true,     // random mode: never same quote twice in a row
  fontName: "Helvetica Neue",
  fontSize: 18,
  authorFontSize: 13,
  autoTheme: true,       // follow light/dark mode
  dark:  { text: "#FFFFFF", author: "#B0B0B8", bg: "#1C1C1E" },
  light: { text: "#1C1C1E", author: "#6E6E73", bg: "#F2F2F7" },
  padding: 15,
  refreshMinutes: 30     // hint to iOS (not a guarantee)
};

// ---------------- FILE LOADING ----------------
const local = FileManager.local();
const localDir = local.documentsDirectory();
const localPath = local.joinPath(localDir, CONFIG.fileName);

function parse(text) {
  return (text || "").split("\n").map(l => l.trim()).filter(l => l.length > 0);
}

let quotes = [];

// 1) Local storage (written by ImportQuotes)
if (local.fileExists(localPath)) {
  quotes = parse(local.readString(localPath));
}

// 2) Fallback: iCloud Drive/Scriptable (visible in Files app)
if (quotes.length === 0) {
  try {
    const ic = FileManager.iCloud();
    const p = ic.joinPath(ic.documentsDirectory(), CONFIG.fileName);
    if (ic.fileExists(p)) {
      await ic.downloadFileFromiCloud(p);
      quotes = parse(ic.readString(p));
    }
  } catch (e) { /* iCloud unavailable — fine, we're offline-first */ }
}

// 3) Nothing found: create a starter file locally
if (quotes.length === 0) {
  const starter = [
    "The best camera is the one you have with you. — Chase Jarvis",
    "Your first 10,000 photographs are your worst. — Henri Cartier-Bresson",
    "Light makes photography. Embrace light. — Galen Rowell"
  ].join("\n");
  local.writeString(localPath, starter);
  quotes = parse(starter);
}

// ---------------- STATE (no-repeat / sequential) ----------------
const statePath = local.joinPath(localDir, ".quote_widget_state.json");
let state = {};
try { state = JSON.parse(local.readString(statePath)) || {}; } catch (e) {}

// ---------------- QUOTE SELECTION ----------------
const n = quotes.length;
let index;
if (CONFIG.mode === "daily") {
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  index = dayOfYear % n;
} else if (CONFIG.mode === "sequential") {
  index = ((state.seqPos ?? -1) + 1) % n;
  state.seqPos = index;
} else {
  index = Math.floor(Math.random() * n);
  if (CONFIG.avoidRepeat && n > 1 && index === state.lastIndex) {
    index = (index + 1 + Math.floor(Math.random() * (n - 1))) % n;
  }
  state.lastIndex = index;
}
try { local.writeString(statePath, JSON.stringify(state)); } catch (e) {}

// Split "Quote — Author" (last em-dash wins, so inner dashes are safe)
let line = quotes[index];
let quoteText = line, author = "";
const dash = line.lastIndexOf(" — ");
if (dash > 0) {
  quoteText = line.slice(0, dash);
  author = line.slice(dash + 3);
}

// ---------------- BUILD WIDGET ----------------
const family = config.widgetFamily || "medium";
const scale = {
  accessoryInline: 0.7, accessoryCircular: 0.6, accessoryRectangular: 0.8,
  small: 0.85, medium: 1, large: 1.15, extraLarge: 1.3
}[family] || 1;

const theme = (CONFIG.autoTheme && !Device.isUsingDarkAppearance())
  ? CONFIG.light : CONFIG.dark;

const w = new ListWidget();
w.backgroundColor = new Color(theme.bg);
w.setPadding(CONFIG.padding, CONFIG.padding, CONFIG.padding, CONFIG.padding);
w.url = URLScheme.forRunningScript(); // tap = refresh
w.refreshAfterDate = new Date(Date.now() + CONFIG.refreshMinutes * 60000);

const t = w.addText(quoteText);
t.font = new Font(CONFIG.fontName, Math.round(CONFIG.fontSize * scale));
t.textColor = new Color(theme.text);
t.leftAlignText();
t.lineLimit = family === "accessoryInline" ? 1 : (family === "accessoryCircular" ? 3 : 0);
t.minimumScaleFactor = 0.5;

if (author && family !== "accessoryInline" && family !== "accessoryCircular") {
  w.addSpacer(4);
  const a = w.addText("— " + author);
  a.font = new Font(CONFIG.fontName, Math.round(CONFIG.authorFontSize * scale));
  a.textColor = new Color(theme.author);
  a.leftAlignText();
}

console.log("Quotes loaded: " + n + " | mode: " + CONFIG.mode + " | showing #" + (index + 1));

if (config.runsInWidget) {
  Script.setWidget(w);
} else if (!config.runsFromHomeScreen) {
  await w.presentMedium(); // preview when testing in-app
}
Script.complete();
