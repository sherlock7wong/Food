const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const resultPath = path.join(__dirname, ".desktop-smoke-result.json");
const smokeDataPath = path.join(__dirname, ".electron-smoke-data");

fs.mkdirSync(smokeDataPath, { recursive: true });
app.setPath("userData", path.join(smokeDataPath, "user-data"));
app.setPath("sessionData", path.join(smokeDataPath, "session-data"));

app.commandLine.appendSwitch("disable-gpu");
app.commandLine.appendSwitch("disk-cache-dir", path.join(smokeDataPath, "cache"));
app.commandLine.appendSwitch("user-data-dir", path.join(smokeDataPath, "profile"));
app.commandLine.appendSwitch("no-sandbox");
app.disableHardwareAcceleration();

function writeResult(status, details) {
  fs.writeFileSync(
    resultPath,
    `${JSON.stringify({ status, ...details }, null, 2)}\n`,
    "utf8",
  );
}

async function runSmokeTest() {
  const timeout = setTimeout(() => {
    writeResult("failed", { reason: "timeout" });
    app.exit(1);
  }, 30000);

  const win = new BrowserWindow({
    show: false,
    width: 1280,
    height: 860,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  await win.loadURL(pathToFileURL(path.join(__dirname, "index.html")).href);

  const result = await win.webContents.executeJavaScript(`
    (() => {
      const strictnessOption = document.querySelector('#healthStrictness option[value="careful"]');
      const optionStyle = strictnessOption ? getComputedStyle(strictnessOption) : null;
      return {
        title: document.title,
        hasShell: Boolean(document.querySelector(".app-shell")),
        hasSidebar: Boolean(document.querySelector(".sidebar")),
        hasRecipeGrid: Boolean(document.querySelector("#recipeGrid")),
        hasHealthSummary: Boolean(document.querySelector("#healthSummary")),
        hasHealthConditions: Boolean(document.querySelector("#healthConditions [data-health-condition]")),
        hasHealthGoals: Boolean(document.querySelector("#healthGoals [data-health-goal]")),
        hasCarefulStrictness: Boolean(strictnessOption),
        healthStrictnessOptionColor: optionStyle?.color || "",
        healthStrictnessOptionBackground: optionStyle?.backgroundColor || "",
        hasReadableHealthStrictnessOptions: optionStyle?.color === "rgb(15, 17, 18)" && optionStyle?.backgroundColor === "rgb(255, 255, 255)",
        hasAppScript: Array.from(document.scripts).some((script) => script.src.endsWith("/app.js"))
      };
    })()
  `);

  if (!result.hasShell || !result.hasSidebar || !result.hasRecipeGrid || !result.hasHealthSummary || !result.hasHealthConditions || !result.hasHealthGoals || !result.hasCarefulStrictness || !result.hasReadableHealthStrictnessOptions || !result.hasAppScript) {
    throw new Error(`Desktop smoke test failed: ${JSON.stringify(result)}`);
  }

  clearTimeout(timeout);
  writeResult("passed", result);
  console.log(`Desktop smoke test passed: ${JSON.stringify(result)}`);
}

app.whenReady()
  .then(runSmokeTest)
  .then(() => app.quit())
  .catch((error) => {
    writeResult("failed", { message: error.message, stack: error.stack });
    console.error(error);
    app.exit(1);
  });
