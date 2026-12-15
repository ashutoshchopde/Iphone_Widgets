// ============================================================
// QuoteWidget — offline quote widget for Scriptable (iOS)
// Reads quotes.txt from local storage, with iCloud fallback.
// ============================================================

const CONFIG = {
  fileName: "quotes.txt",
  mode: "random",             // "random" | "daily" | "sequential"
  avoidRepeat: true,
  fontName: "Helvetica Neue",
  fontSize: 18,
  authorFontSize: 13,
  autoTheme: true,
  dark:  { text: "#FFFFFF", author: "#B0B0B8", bg: "#1C1C1E" },
  light: { text: "#1C1C1E", author: "#6E6E73", bg: "#F2F2F7" },
  padding: 15,
  refreshMinutes: 30
};

function validateConfig(config) {
  const allowedModes = ["random", "daily", "sequential"];
  if (!allowedModes.includes(config.mode)) config.mode = "random";
  if (!Number.isFinite(config.fontSize) || config.fontSize < 8 || config.fontSize > 48) config.fontSize = 18;
  if (!Number.isFinite(config.authorFontSize) || config.authorFontSize < 8 || config.authorFontSize > 32) config.authorFontSize = 13;
  if (!Number.isFinite(config.refreshMinutes) || config.refreshMinutes < 5 || config.refreshMinutes > 1440) config.refreshMinutes = 30;
  if (!Number.isFinite(config.padding) || config.padding < 0 || config.padding > 40) config.padding = 15;
}
validateConfig(CONFIG);

function parse(text) {
  return (typeof text === "string" ? text : "")
    .split(/\r?\n/).map(line => line.trim()).filter(Boolean);
}

const local = FileManager.local();
const localDir = local.documentsDirectory();
const localPath = local.joinPath(localDir, CONFIG.fileName);
let quotes = [];

try {
  if (local.fileExists(localPath)) quotes = parse(local.readString(localPath));
} catch (error) {
  console.warn("Local quote file could not be read: " + error);
}

if (quotes.length === 0) {
  try {
    const ic = FileManager.iCloud();
    const cloudPath = ic.joinPath(ic.documentsDirectory(), CONFIG.fileName);
    if (ic.fileExists(cloudPath)) {
      await ic.downloadFileFromiCloud(cloudPath);
      quotes = parse(ic.readString(cloudPath));
    }
  } catch (error) {
    console.warn("iCloud fallback unavailable: " + error);
  }
}

if (quotes.length === 0) {
  const starter = [
    "The best camera is the one you have with you. — Chase Jarvis",
    "Your first 10,000 photographs are your worst. — Henri Cartier-Bresson",
    "Light makes photography. Embrace light. — Galen Rowell"
  ].join("\n");
  try {
    local.writeString(localPath, starter);
    quotes = parse(starter);
  } catch (error) {
    throw new Error("No quotes could be loaded and starter data could not be saved: " + error);
  }
}

// ---------------- STATE ----------------
const statePath = local.joinPath(localDir, ".quote_widget_state.json");
const defaultState = { version: 1, seqPos: 0, lastIndex: -1 };
let state = { ...defaultState };
try {
  if (local.fileExists(statePath)) {
    const parsed = JSON.parse(local.readString(statePath));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      if (Number.isInteger(parsed.seqPos) && parsed.seqPos >= 0 && parsed.seqPos < quotes.length) {
        state.seqPos = parsed.seqPos;
      }
      if (Number.isInteger(parsed.lastIndex) && parsed.lastIndex >= -1 && parsed.lastIndex < quotes.length) {
        state.lastIndex = parsed.lastIndex;
      }
    }
  }
} catch (error) {
  console.warn("Widget state was invalid; safe defaults used: " + error);
}

const n = quotes.length;
let index;
let stateChanged = false;

if (CONFIG.mode === "daily") {
  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  index = dayOfYear % n;
} else if (CONFIG.mode === "sequential") {
  // Widget timeline renders must be side-effect free. Advance only when the
  // script is explicitly launched from the Home Screen (tap-to-refresh).
  index = state.seqPos % n;
  if (!config.runsInWidget && config.runsFromHomeScreen) {
    state.seqPos = (index + 1) % n;
    stateChanged = true;
  }
} else {
  index = Math.floor(Math.random() * n);
  if (CONFIG.avoidRepeat && n > 1 && index === state.lastIndex) {
    index = (index + 1 + Math.floor(Math.random() * (n - 1))) % n;
  }
  if (state.lastIndex !== index) {
    state.lastIndex = index;
    stateChanged = true;
  }
}

if (stateChanged) {
  try {
    local.writeString(statePath, JSON.stringify({ version: 1, seqPos: state.seqPos, lastIndex: state.lastIndex }));
  } catch (error) {
    console.warn("Widget state could not be saved: " + error);
  }
}

// Split "Quote — Author" using the last em dash.
let line = quotes[index];
let quoteText = line;
let author = "";
const dash = line.lastIndexOf(" — ");
if (dash > 0) {
  quoteText = line.slice(0, dash);
  author = line.slice(dash + 3);
}

const family = config.widgetFamily || "medium";
const scale = {
  accessoryInline: 0.7, accessoryCircular: 0.6, accessoryRectangular: 0.8,
  small: 0.85, medium: 1, large: 1.15, extraLarge: 1.3
}[family] || 1;

const theme = (CONFIG.autoTheme && !Device.isUsingDarkAppearance()) ? CONFIG.light : CONFIG.dark;
const widget = new ListWidget();
widget.backgroundColor = new Color(theme.bg);
widget.setPadding(CONFIG.padding, CONFIG.padding, CONFIG.padding, CONFIG.padding);
widget.url = URLScheme.forRunningScript();
widget.refreshAfterDate = new Date(Date.now() + CONFIG.refreshMinutes * 60000);

const quote = widget.addText(quoteText);
quote.font = new Font(CONFIG.fontName, Math.round(CONFIG.fontSize * scale));
quote.textColor = new Color(theme.text);
quote.leftAlignText();
quote.lineLimit = family === "accessoryInline" ? 1 : (family === "accessoryCircular" ? 3 : 0);
quote.minimumScaleFactor = 0.5;

if (author && family !== "accessoryInline" && family !== "accessoryCircular") {
  widget.addSpacer(4);
  const attribution = widget.addText("— " + author);
  attribution.font = new Font(CONFIG.fontName, Math.round(CONFIG.authorFontSize * scale));
  attribution.textColor = new Color(theme.author);
  attribution.leftAlignText();
}

console.log("Quotes loaded: " + n + " | mode: " + CONFIG.mode + " | showing #" + (index + 1));
if (config.runsInWidget) {
  Script.setWidget(widget);
} else if (!config.runsFromHomeScreen) {
  await widget.presentMedium();
}
Script.complete();
