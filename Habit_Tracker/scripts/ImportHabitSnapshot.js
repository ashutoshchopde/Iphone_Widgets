// ============================================================
// ImportHabitSnapshot — schema-validated, offline-first importer.
// Reads a Habit Tracker export and atomically replaces one local snapshot.
// ============================================================

const FILE_NAME = "habit-tracker-widget.json";
const MAX_FILE_LENGTH = 100000;
const MAX_HABITS = 50;
const MAX_TASKS = 100;
const MAX_NAME_LENGTH = 80;

function isPlainObject(value) {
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
    ? value.replace(/[\u0000-\u001F\u007F-\u009F]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH)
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
    throw new Error("This file is not a supported Habit Tracker widget snapshot.");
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
function utf8ByteLength(value) {
  let length = 0;
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    if (code <= 0x7F) length += 1;
    else if (code <= 0x7FF) length += 2;
    else if (code >= 0xD800 && code <= 0xDBFF && index + 1 < value.length &&
        value.charCodeAt(index + 1) >= 0xDC00 && value.charCodeAt(index + 1) <= 0xDFFF) {
      length += 4;
      index++;
    } else length += 3;
  }
  return length;
}

function pathFromFileURL(value) {
  if (typeof value !== "string" || value.length > 4096 || !value.startsWith("file://")) {
    throw new Error("Shared file URL is invalid.");
  }
  return decodeURIComponent(value.slice("file://".length));
}

function writeSnapshotAtomically(fileManager, fileName, contents) {
  const directory = fileManager.documentsDirectory();
  const destination = fileManager.joinPath(directory, fileName);
  const temporary = destination + ".installing";
  const backup = destination + ".bak";
  const hadOriginal = fileManager.fileExists(destination);
  const originalContent = hadOriginal ? fileManager.readString(destination) : null;

  try {
    if (fileManager.fileExists(temporary)) fileManager.remove(temporary);
    fileManager.writeString(temporary, contents);
    if (fileManager.readString(temporary) !== contents) {
      throw new Error("Temporary snapshot verification failed.");
    }

    if (hadOriginal) {
      fileManager.writeString(backup, originalContent);
      if (fileManager.readString(backup) !== originalContent) {
        throw new Error("The previous snapshot backup could not be verified; the active snapshot was not changed.");
      }
    }

    try {
      fileManager.writeString(destination, fileManager.readString(temporary));
      if (fileManager.readString(destination) !== contents) {
        throw new Error("The installed snapshot could not be verified.");
      }
    } catch (writeError) {
      try {
        if (hadOriginal) {
          fileManager.writeString(destination, originalContent);
          if (fileManager.readString(destination) !== originalContent) {
            throw new Error("Restored snapshot did not match the previous contents.");
          }
        } else if (fileManager.fileExists(destination)) {
          fileManager.remove(destination);
        }
      } catch (restoreError) {
        throw new Error("Import failed and rollback also failed. Preserve " + backup + ". " +
          writeError.message + ". Rollback: " + restoreError.message);
      }
      throw new Error("Import failed; the previous snapshot was restored. " + writeError.message);
    }
    try { fileManager.remove(temporary); } catch (_) { /* The verified destination is safe; a leftover temp file is harmless. */ }
    return { backup: hadOriginal ? backup : null };
  } catch (error) {
    if (fileManager.fileExists(temporary)) fileManager.remove(temporary);
    throw error;
  }
}

async function chooseSourcePath() {
  if (args.fileURLs && args.fileURLs.length) return pathFromFileURL(args.fileURLs[0]);
  const selected = await DocumentPicker.open(["public.json"]);
  if (!selected || !selected.length) return null;
  return selected[0];
}

async function main() {
  const alert = new Alert();
  let sourcePath;
  try {
    sourcePath = await chooseSourcePath();
  } catch (error) {
    alert.title = "Could not open snapshot";
    alert.message = "Choose the Habit Tracker export again from Files or the share sheet. " + error.message;
    alert.addAction("OK");
    await alert.presentAlert();
    return;
  }
  if (!sourcePath) return;

  const fm = FileManager.local();
  let incoming;
  try {
    const contents = fm.readString(sourcePath);
    if (typeof contents !== "string" || contents.length === 0 || utf8ByteLength(contents) > MAX_FILE_LENGTH) {
      throw new Error("The selected file is empty or too large.");
    }
    incoming = validateSnapshot(JSON.parse(contents));
  } catch (error) {
    alert.title = "Snapshot rejected";
    alert.message = "No local widget data was changed. " + error.message;
    alert.addAction("OK");
    await alert.presentAlert();
    return;
  }

  const preview = new Alert();
  preview.title = "Import Habit Tracker snapshot?";
  preview.message =
    "Snapshot date: " + incoming.dateKey + "\n" +
    "Generated: " + new Date(incoming.generatedAt).toLocaleString() + "\n\n" +
    "Today: " + incoming.summary.dailyCompleted + "/" + incoming.summary.dailyTotal + " completed\n" +
    "This week: " + incoming.summary.weeklyCompleted + "/" + incoming.summary.weeklyTarget + " completed\n\n" +
    "This replaces the local read-only widget snapshot. It does not change Habit Tracker.";
  preview.addAction("Import snapshot");
  preview.addCancelAction("Cancel");
  if (await preview.presentAlert() !== 0) return;

  try {
    writeSnapshotAtomically(fm, FILE_NAME, JSON.stringify(incoming));
  } catch (error) {
    const failed = new Alert();
    failed.title = "Import failed";
    failed.message = error.message;
    failed.addAction("OK");
    await failed.presentAlert();
    return;
  }

  const done = new Alert();
  done.title = "Widget snapshot imported";
  done.message = "Your Scriptable widget will use this snapshot on its next refresh. iOS controls the exact refresh time.";
  done.addAction("Done");
  await done.presentAlert();
}

/* HT_TEST_ONLY_START */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { validateSnapshot, pathFromFileURL, writeSnapshotAtomically, utf8ByteLength, FILE_NAME, MAX_FILE_LENGTH };
}
/* HT_TEST_ONLY_END */

await main();
Script.complete();