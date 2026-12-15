const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const installerSource = fs.readFileSync(
  "Daily_Motivational_Quotes/scripts/InstallWidgets.js",
  "utf8"
);
const packagePath = "Daily_Motivational_Quotes/install/InstallWidgets.scriptable";
const installerPackage = JSON.parse(fs.readFileSync(packagePath, "utf8"));

const testableSource = installerSource.replace(
  /\nawait main\(\);\s*Script\.complete\(\);?\s*$/,
  "\nglobalThis.__installerTest = { selectTarget, validateHttpResponse, validateDownloadedSource, writeVerifiedFile, INSTALL_FILES };"
);
const sandbox = {};
vm.runInNewContext(testableSource, sandbox);
const installer = sandbox.__installerTest;

test("Scriptable package embeds the exact tested installer source", () => {
  assert.equal(installerPackage.name, "InstallWidgets");
  assert.equal(installerPackage.script, installerSource);
  assert.equal(installerPackage.always_run_in_app, true);
});

test("all is the default target and selects only the two project scripts", () => {
  const names = installer.selectTarget("all").map(file => file.filename);
  assert.equal(names.join(","), "QuoteWidget.js,ImportQuotes.js");
  assert.equal(installer.selectTarget(undefined).length, 2);
});

test("individual install targets are allowlisted", () => {
  assert.equal(
    installer.selectTarget("QuoteWidget.js").map(file => file.filename).join(","),
    "QuoteWidget.js"
  );
  assert.equal(
    installer.selectTarget("ImportQuotes.js").map(file => file.filename).join(","),
    "ImportQuotes.js"
  );
  assert.throws(() => installer.selectTarget("https://attacker.invalid/payload.js"), /Unsupported install target/);
});


test("only successful HTTP responses are accepted", () => {
  const file = installer.INSTALL_FILES[0];
  assert.doesNotThrow(() => installer.validateHttpResponse(file, 200));
  assert.throws(() => installer.validateHttpResponse(file, 404), /HTTP 404/);
  assert.throws(() => installer.validateHttpResponse(file, 500), /HTTP 500/);
});

test("source validation rejects unexpected redirects and HTML responses", () => {
  const file = installer.INSTALL_FILES[0];
  const validSource = "// QuoteWidget — offline quote widget\n" + "x".repeat(100) + "\nScript.setWidget(widget);";
  assert.throws(
    () => installer.validateDownloadedSource(file, validSource, "https://attacker.invalid/payload.js"),
    /unexpected redirect/
  );
  assert.throws(
    () => installer.validateDownloadedSource(file, "<!DOCTYPE html><html></html>", file.url),
    /outside the allowed size|web page/
  );
});

test("source validation checks file-specific markers and size", () => {
  const file = installer.INSTALL_FILES[0];
  assert.equal(
    installer.validateDownloadedSource(
      file,
      "// QuoteWidget — offline quote widget\n" + "x".repeat(100) + "\nScript.setWidget(widget);",
      file.url
    ),
    true
  );
  assert.throws(
    () => installer.validateDownloadedSource(file, "x".repeat(150), file.url),
    /failed source validation/
  );
  assert.throws(
    () => installer.validateDownloadedSource(file, "x".repeat(file.maxLength + 1), file.url),
    /outside the allowed size/
  );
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
      if (failDestinationWriteOnce && path === "documents/QuoteWidget.js" && !failed) {
        failed = true;
        files.set(path, value.slice(0, Math.max(1, Math.floor(value.length / 2))));
        throw new Error("simulated disk write failure");
      }
      files.set(path, value);
    },
    remove: path => files.delete(path)
  };
}

test("existing script is backed up before replacement", () => {
  const fm = fakeFileManager({ "documents/QuoteWidget.js": "user-customized-old-script" });
  const file = installer.INSTALL_FILES[0];
  const newSource = "// QuoteWidget — offline quote widget\n" + "n".repeat(120) + "\nScript.setWidget(widget);";
  const result = installer.writeVerifiedFile(fm, file, newSource);
  assert.equal(fm.files.get("documents/QuoteWidget.js"), newSource);
  assert.equal(fm.files.get(result.backup), "user-customized-old-script");
  assert.match(result.backup, /QuoteWidget\.js\.backup-/);
});

test("failed destination write restores the original script", () => {
  const fm = fakeFileManager(
    { "documents/QuoteWidget.js": "original-script" },
    true
  );
  const file = installer.INSTALL_FILES[0];
  const newSource = "// QuoteWidget — offline quote widget\n" + "n".repeat(120) + "\nScript.setWidget(widget);";
  assert.throws(
    () => installer.writeVerifiedFile(fm, file, newSource),
    /previous script was restored/
  );
  assert.equal(fm.files.get("documents/QuoteWidget.js"), "original-script");
  assert.equal(fm.files.get("documents/QuoteWidget.js.installing"), undefined);
  assert.ok([...fm.files.keys()].some(path => /QuoteWidget\.js\.backup-/.test(path)));
});
