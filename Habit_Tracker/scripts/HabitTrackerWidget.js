// ============================================================
// HabitTrackerWidget — offline, read-only Scriptable widget.
// Reads the user-imported snapshot from local Scriptable storage.
// It never writes Habit Tracker data and makes no network requests.
// ============================================================

const CONFIG = {
  fileName: "habit-tracker-widget.json",
  appUrl: "https://ashutoshchopde.github.io/habit-tracker/",
  refreshAtNextLocalMidnight: true,
  maxDailyRows: 6,
  maxWeeklyRows: 3,
  maxTaskRows: 4,
  light: {
    background: "#F4F6FA",
    card: "#FFFFFF",
    text: "#172033",
    muted: "#667085",
    track: "#DDE3EC"
  },
  dark: {
    background: "#171A21",
    card: "#222833",
    text: "#F4F6FA",
    muted: "#A8B1C0",
    track: "#394252"
  }
};

function isPlainObject(value) {
const MAX_TASKS = 100;

  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parts = value.split("-").map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.getFullYear() === parts[0] && date.getMonth() === parts[1] - 1 && date.getDate() === parts[2];
}

function cleanName(value) {
  return typeof value === "string"
    ? value.replace(/[\u0000-\u001F\u007F-\u009F]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80)
    : "";
}

function cleanId(value) {
  if (typeof value !== "string" || value.length > 128 || value.trim() !== value) return "";
  // eslint-disable-next-line no-control-regex -- IDs are opaque URL tokens.
  return /[\u0000-\u001F\u007F-\u009F]/.test(value) ? "" : value;
}


function validateSnapshot(value) {
  const legacy = isPlainObject(value) && value.schemaVersion === 1;
  if (!isPlainObject(value) || (!legacy && value.schemaVersion !== 2) ||
      value.type !== "habit-tracker.widget-snapshot") {
    throw new Error("Unsupported Habit Tracker snapshot format.");
  }
  if (typeof value.generatedAt !== "string" || value.generatedAt.length > 40 ||
      !Number.isFinite(Date.parse(value.generatedAt)) ||
      !isDateKey(value.dateKey) || !isDateKey(value.weekStartKey)) {
    throw new Error("Snapshot date information is invalid.");
  }
  if (value.timeZone !== null && (typeof value.timeZone !== "string" || value.timeZone.length > 80)) {
    throw new Error("Snapshot timezone is invalid.");
  }
  if (!isPlainObject(value.summary) ||
      !Number.isInteger(value.summary.dailyCompleted) || value.summary.dailyCompleted < 0 ||
      !Number.isInteger(value.summary.dailyTotal) || value.summary.dailyTotal < 0 ||
      !Number.isInteger(value.summary.weeklyCompleted) || value.summary.weeklyCompleted < 0 ||
      !Number.isInteger(value.summary.weeklyTarget) || value.summary.weeklyTarget < 0) {
    throw new Error("Snapshot summary is invalid.");
  }
  if (!Array.isArray(value.dailyHabits) || value.dailyHabits.length > 50 ||
      !Array.isArray(value.weeklyHabits) || value.weeklyHabits.length > 50) {
    throw new Error("Snapshot habit lists exceed the allowed size.");
  }

  const dailyHabits = value.dailyHabits.map(item => {
    if (!isPlainObject(item)) throw new Error("A daily habit entry is invalid.");
    const name = cleanName(item.name);
    if (!name || typeof item.color !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(item.color) ||
        !["completed", "pending"].includes(item.status)) {
      throw new Error("A daily habit entry failed validation.");
    }
    if (legacy) return { name, color: item.color.toUpperCase(), status: item.status };
    const id = cleanId(item.id);
    const slot = item.slot;
    if (!id || (slot !== "morning" && slot !== "afternoon" &&
        slot !== "evening" && slot !== "anytime")) {
      throw new Error("A daily habit deep link or time slot is invalid.");
    }
    return { id, name, color: item.color.toUpperCase(), slot, status: item.status };
  });

  const weeklyHabits = value.weeklyHabits.map(item => {
    if (!isPlainObject(item)) throw new Error("A weekly habit entry is invalid.");
    const name = cleanName(item.name);
    if (!name || typeof item.color !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(item.color) ||
        !Number.isInteger(item.completed) || !Number.isInteger(item.target) ||
        item.target < 1 || item.target > 7 || item.completed < 0 || item.completed > item.target) {
      throw new Error("A weekly habit entry failed validation.");
    }
    if (legacy) return { name, color: item.color.toUpperCase(), completed: item.completed, target: item.target };
    const id = cleanId(item.id);
    if (!id) throw new Error("A weekly habit deep link is invalid.");
    return { id, name, color: item.color.toUpperCase(), completed: item.completed, target: item.target };
  });

  const dailyCompleted = dailyHabits.filter(item => item.status === "completed").length;
  const weeklyCompleted = weeklyHabits.reduce((sum, item) => sum + item.completed, 0);
  const weeklyTarget = weeklyHabits.reduce((sum, item) => sum + item.target, 0);
  if (value.summary.dailyCompleted !== dailyCompleted || value.summary.dailyTotal !== dailyHabits.length ||
      value.summary.weeklyCompleted !== weeklyCompleted || value.summary.weeklyTarget !== weeklyTarget) {
    throw new Error("Snapshot totals do not match the included habit entries.");
  }

  if (legacy) {
    return {
      schemaVersion: 1,
      type: "habit-tracker.widget-snapshot",
      generatedAt: value.generatedAt,
      timeZone: value.timeZone,
      dateKey: value.dateKey,
      weekStartKey: value.weekStartKey,
      summary: { dailyCompleted, dailyTotal: dailyHabits.length, weeklyCompleted, weeklyTarget },
      dailyHabits,
      weeklyHabits
    };
  }

  if (!Array.isArray(value.tasks) || value.tasks.length > MAX_TASKS ||
      !Number.isInteger(value.summary.tasksCompleted) || value.summary.tasksCompleted < 0 ||
      !Number.isInteger(value.summary.tasksTotal) || value.summary.tasksTotal < 0) {
    throw new Error("Snapshot task list or totals are invalid.");
  }
  const tasks = value.tasks.map(item => {
    if (!isPlainObject(item)) throw new Error("A task entry is invalid.");
    const id = cleanId(item.id);
    const name = cleanName(item.name);
    if (!id || !name || !isDateKey(item.dueDate) ||
        !["pending", "completed"].includes(item.status) ||
        !["none", "daily", "weekly", "monthly", "yearly"].includes(item.recurrence)) {
      throw new Error("A task entry failed validation.");
    }
    if (item.status === "completed") {
      if (item.completedDate !== value.dateKey) throw new Error("A completed task date is invalid.");
      return {
        id, name, dueDate: item.dueDate, status: "completed",
        completedDate: item.completedDate, recurrence: item.recurrence
      };
    }
    if (item.completedDate !== undefined) throw new Error("A pending task cannot have a completion date.");
    return { id, name, dueDate: item.dueDate, status: "pending", recurrence: item.recurrence };
  });
  const tasksCompleted = tasks.filter(item => item.status === "completed").length;
  if (value.summary.tasksCompleted !== tasksCompleted || value.summary.tasksTotal !== tasks.length) {
    throw new Error("Snapshot task totals do not match the included tasks.");
  }

  return {
    schemaVersion: 2,
    type: "habit-tracker.widget-snapshot",
    generatedAt: value.generatedAt,
    timeZone: value.timeZone,
    dateKey: value.dateKey,
    weekStartKey: value.weekStartKey,
    summary: {
      dailyCompleted, dailyTotal: dailyHabits.length, weeklyCompleted, weeklyTarget,
      tasksCompleted, tasksTotal: tasks.length
    },
    dailyHabits,
    weeklyHabits,
    tasks
  };
}
function localDateKey(date) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}

function nextLocalMidnight(now) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 5, 0);
}

function safeUpdatedTime(value) {
  try {
    return new Date(value).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  } catch (_) {
    return "";
  }
}

function toColor(value) {
  return value instanceof Color ? value : new Color(value);
}

function buildItemUrl(type, id, dateKey) {
  if (!id || !dateKey) return CONFIG.appUrl;
  return CONFIG.appUrl + "?widgetItem=" + encodeURIComponent(type) +
    "&widgetId=" + encodeURIComponent(id) +
    "&widgetDate=" + encodeURIComponent(dateKey);
}

function strikeThroughText(value) {
  return Array.from(String(value)).map(character =>
    /[\p{L}\p{N}]/u.test(character) ? character + "\u0336" : character
  ).join("");
}

function addLabel(widget, text, font, color, options = {}) {
  const item = widget.addText(String(text));
  item.font = font;
  item.textColor = toColor(color);
  item.minimumScaleFactor = 0.7;
  if (options.center) item.centerAlignText();
  if (options.lineLimit) item.lineLimit = options.lineLimit;
  return item;
}

function addHabitLine(widget, item, colors, dateKey) {
  const row = widget.addStack();
  row.url = buildItemUrl("habit", item.id, dateKey);
  row.centerAlignContent();
  const completed = item.status === "completed";
  const marker = row.addText(completed ? "✓" : "○");
  marker.font = Font.semiboldSystemFont(12);
  marker.textColor = completed ? toColor(item.color) : toColor(colors.muted);
  row.addSpacer(6);
  const name = row.addText(completed ? strikeThroughText(item.name) : item.name);
  name.font = Font.systemFont(12);
  name.textColor = toColor(completed ? colors.muted : colors.text);
  name.lineLimit = 1;
  name.minimumScaleFactor = 0.75;
  return row;
}

function addTaskLine(widget, item, colors) {
  const row = widget.addStack();
  row.url = buildItemUrl("task", item.id, item.dueDate);
  row.centerAlignContent();
  const completed = item.status === "completed";
  const marker = row.addText(completed ? "✓" : "○");
  marker.font = Font.semiboldSystemFont(12);
  marker.textColor = toColor(completed ? colors.muted : colors.text);
  row.addSpacer(6);
  const name = row.addText(completed ? strikeThroughText(item.name) : item.name);
  name.font = Font.systemFont(11);
  name.textColor = toColor(completed ? colors.muted : colors.text);
  name.lineLimit = 1;
  name.minimumScaleFactor = 0.7;
  return row;
}

function showMessage(widget, colors, title, message) {
  addLabel(widget, title, Font.semiboldSystemFont(15), colors.text, { lineLimit: 2 });
  widget.addSpacer(5);
  addLabel(widget, message, Font.systemFont(11), colors.muted, { lineLimit: 4 });
}

function renderWidget(snapshot, state, family, now) {
  const widget = new ListWidget();
  const dark = Device.isUsingDarkAppearance();
  const colors = dark ? CONFIG.dark : CONFIG.light;
  widget.backgroundColor = new Color(colors.background);
  widget.url = CONFIG.appUrl;
  if (CONFIG.refreshAtNextLocalMidnight) widget.refreshAfterDate = nextLocalMidnight(now);

  if (state === "missing") {
    showMessage(widget, colors, "Habit Tracker", "Import a snapshot using ImportHabitSnapshot in Scriptable.");
    return widget;
  }
  if (state === "invalid") {
    showMessage(widget, colors, "Snapshot unavailable", "Re-export from Habit Tracker and import again.");
    return widget;
  }
  if (snapshot.dateKey !== localDateKey(now)) {
    showMessage(widget, colors, "Snapshot is out of date", "From " + snapshot.dateKey + ". Export and import a fresh snapshot in Habit Tracker.");
    return widget;
  }

  const tasks = Array.isArray(snapshot.tasks) ? snapshot.tasks : [];
  const firstItem = snapshot.dailyHabits[0] || tasks[0] || snapshot.weeklyHabits[0];
  if (family === "small" || String(family).startsWith("accessory")) {
    if (firstItem) {
      widget.url = firstItem === tasks[0]
        ? buildItemUrl("task", firstItem.id, firstItem.dueDate)
        : buildItemUrl("habit", firstItem.id, snapshot.dateKey);
    }
  }

  const daily = snapshot.summary.dailyCompleted + "/" + snapshot.summary.dailyTotal;
  const weekly = snapshot.summary.weeklyCompleted + "/" + snapshot.summary.weeklyTarget;
  const taskCompleted = Number.isInteger(snapshot.summary.tasksCompleted) ? snapshot.summary.tasksCompleted : 0;
  const taskTotal = Number.isInteger(snapshot.summary.tasksTotal) ? snapshot.summary.tasksTotal : tasks.length;
  const taskProgress = taskCompleted + "/" + taskTotal;
  if (family === "accessoryInline") {
    addLabel(widget, "Habits " + daily + " · Tasks " + taskProgress, Font.semiboldSystemFont(12), colors.text, { lineLimit: 1 });
    return widget;
  }
  if (family === "accessoryCircular") {
    const total = snapshot.summary.dailyTotal;
    const pct = total ? Math.round(snapshot.summary.dailyCompleted / total * 100) : 0;
    addLabel(widget, total ? pct + "%" : "—", Font.boldSystemFont(20), colors.text, { center: true });
    addLabel(widget, "Today", Font.systemFont(9), colors.muted, { center: true });
    return widget;
  }

  addLabel(widget, "Habit Tracker", Font.semiboldSystemFont(14), colors.text, { lineLimit: 1 });
  widget.addSpacer(2);
  const header = widget.addStack();
  header.centerAlignContent();
  addLabel(header, "Today  " + daily, Font.semiboldSystemFont(12), colors.text, { lineLimit: 1 });
  header.addSpacer();
  addLabel(header, "Tasks  " + taskProgress, Font.systemFont(10), colors.muted, { lineLimit: 1 });
  widget.addSpacer(5);

  const dailyRowLimit = family === "small" || family === "accessoryRectangular"
    ? 2 : family === "large" ? CONFIG.maxDailyRows : 3;
  if (snapshot.dailyHabits.length === 0) {
    if (tasks.length === 0) addLabel(widget, "No scheduled Build habits today", Font.systemFont(11), colors.muted, { lineLimit: 2 });
  } else {
    for (const item of snapshot.dailyHabits.slice(0, dailyRowLimit)) {
      addHabitLine(widget, item, colors, snapshot.dateKey);
      widget.addSpacer(2);
    }
    if (snapshot.dailyHabits.length > dailyRowLimit) {
      addLabel(widget, "+ " + (snapshot.dailyHabits.length - dailyRowLimit) + " more", Font.systemFont(9), colors.muted);
    }
  }

  const taskRowLimit = family === "large" ? CONFIG.maxTaskRows
    : family === "medium" ? 2
    : (family === "small" || family === "accessoryRectangular") && snapshot.dailyHabits.length === 0 ? 2 : 0;
  if (tasks.length > 0 && taskRowLimit > 0) {
    widget.addSpacer(3);
    addLabel(widget, "Tasks", Font.semiboldSystemFont(11), colors.text);
    for (const item of tasks.slice(0, taskRowLimit)) {
      addTaskLine(widget, item, colors);
      widget.addSpacer(2);
    }
    if (tasks.length > taskRowLimit) {
      addLabel(widget, "+ " + (tasks.length - taskRowLimit) + " more", Font.systemFont(9), colors.muted);
    }
  }

  if (family !== "small" && family !== "accessoryRectangular" && snapshot.weeklyHabits.length > 0) {
    widget.addSpacer(4);
    addLabel(widget, "Weekly goals", Font.semiboldSystemFont(11), colors.text);
    for (const item of snapshot.weeklyHabits.slice(0, family === "large" ? CONFIG.maxWeeklyRows : 2)) {
      const line = widget.addStack();
      line.url = buildItemUrl("habit", item.id, snapshot.dateKey);
      line.centerAlignContent();
      const name = line.addText(item.name);
      name.font = Font.systemFont(10);
      name.textColor = toColor(colors.text);
      name.lineLimit = 1;
      line.addSpacer(5);
      const count = line.addText(item.completed + "/" + item.target);
      count.font = Font.semiboldSystemFont(10);
      count.textColor = toColor(colors.muted);
    }
  }

  widget.addSpacer();
  addLabel(widget, "Updated " + safeUpdatedTime(snapshot.generatedAt), Font.systemFont(8), colors.muted);
  return widget;
}

async function main() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), CONFIG.fileName);
  let snapshot = null;
  let state = "missing";
  if (fm.fileExists(path)) {
    try {
      snapshot = validateSnapshot(JSON.parse(fm.readString(path)));
      state = "ready";
    } catch (error) {
      console.warn("Habit Tracker snapshot could not be read: " + error);
      state = "invalid";
    }
  }
  const family = config.widgetFamily || "medium";
  const widget = renderWidget(snapshot, state, family, new Date());
  if (config.runsInWidget) {
    Script.setWidget(widget);
  } else {
    // Always present a preview for manual runs, including URL-scheme launches.
    // runsFromHomeScreen only identifies legacy Home Screen icons; it is not a widget context.
    await widget.presentMedium();
  }
}

/* HT_TEST_ONLY_START */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { validateSnapshot, localDateKey, nextLocalMidnight, safeUpdatedTime, buildItemUrl, strikeThroughText, addHabitLine, addTaskLine, renderWidget, main, CONFIG };
}
/* HT_TEST_ONLY_END */

try {
  await main();
} catch (error) {
  console.error("Habit Tracker widget failed: " + (error && error.stack ? error.stack : error));
  const alert = new Alert();
  alert.title = "Habit Tracker widget could not open";
  alert.message = error && error.message ? error.message : String(error);
  alert.addAction("OK");
  await alert.presentAlert();
} finally {
  Script.complete();
}
