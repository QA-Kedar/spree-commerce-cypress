const { defineConfig } = require("cypress");
const fs = require("fs");
const path = require("path");

// ─── Report Directory Setup ────────────────────────────────────────────────
const reportsDir = path.resolve(__dirname, "cypress/reports/mocha");
if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

module.exports = defineConfig({
  // ─── Core Settings ─────────────────────────────────────────────────────
  projectId: "cypress-portfolio-project",
  defaultCommandTimeout: 10000,
  pageLoadTimeout: 30000,
  requestTimeout: 15000,
  responseTimeout: 15000,
  execTimeout: 60000,
  taskTimeout: 60000,

  // ─── Viewport ──────────────────────────────────────────────────────────
  viewportWidth: 1440,
  viewportHeight: 900,

  // ─── Media ─────────────────────────────────────────────────────────────
  screenshotsFolder: "cypress/screenshots",
  videosFolder: "cypress/videos",
  video: true,
  videoCompression: 32,
  screenshotOnRunFailure: true,
  trashAssetsBeforeRuns: false,

  // ─── Retries ───────────────────────────────────────────────────────────
  retries: {
    runMode: 2,
    openMode: 0,
  },

  // ─── Reporter ──────────────────────────────────────────────────────────
  reporter: "cypress-mochawesome-reporter",
  reporterOptions: {
    reportDir: "cypress/reports/mocha",
    charts: true,
    reportPageTitle: "Cypress Automation Report",
    embeddedScreenshots: true,
    inlineAssets: true,
    saveAllAttempts: false,
    overwrite: false,
    html: true,
    json: true,
    timestamp: "mmddyyyy_HHMMss",
  },

  // ─── Environment Variables ─────────────────────────────────────────────
  env: {
    baseUrl: "https://the-internet.herokuapp.com",
    apiBaseUrl: "https://reqres.in/api",
    defaultUser: {
      username: "tomsmith",
      password: "SuperSecretPassword!",
    },
    invalidUser: {
      username: "wronguser",
      password: "wrongpassword",
    },
    TAGS: "",
    ENVIRONMENT: "staging",
    LOG_LEVEL: "info",
    spreeBaseUrl: "https://demo.spreecommerce.org",
    spreeEmail: "kedar@email.com",
    spreePassword: "Test@123",
    spreeFullName: "kedar das",
  },

  e2e: {
    // ─── Spec Pattern ────────────────────────────────────────────────────
    specPattern: "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
    supportFile: "cypress/support/e2e.js",
    fixturesFolder: "cypress/fixtures",

    // ─── Base URL ────────────────────────────────────────────────────────
    baseUrl: "https://the-internet.herokuapp.com",

    // ─── Experimental Features ───────────────────────────────────────────
    experimentalStudio: false,
    experimentalRunAllSpecs: true,

    // ─── Node Events ─────────────────────────────────────────────────────
    setupNodeEvents(on, config) {
      // ── Reporter Plugin ────────────────────────────────────────────────
      require("cypress-mochawesome-reporter/plugin")(on);

      // ── Grep / Tag Filtering ───────────────────────────────────────────
      require("@cypress/grep/src/plugin")(config);

      // ── Custom Tasks ───────────────────────────────────────────────────
      on("task", {
        // ── Log to Terminal ──────────────────────────────────────────────
        log(message) {
          console.log(`\n  📋 [CYPRESS LOG] ${message}`);
          return null;
        },

        // ── Structured Logger ────────────────────────────────────────────
        logInfo({ level = "INFO", message, data = "" }) {
          const timestamp = new Date().toISOString();
          const color =
            level === "ERROR"
              ? "\x1b[31m"
              : level === "WARN"
              ? "\x1b[33m"
              : level === "SUCCESS"
              ? "\x1b[32m"
              : "\x1b[36m";
          const reset = "\x1b[0m";
          const emoji =
            level === "ERROR"
              ? "❌"
              : level === "WARN"
              ? "⚠️ "
              : level === "SUCCESS"
              ? "✅"
              : "ℹ️ ";
          console.log(
            `${color}${emoji} [${timestamp}] [${level}] ${message}${
              data ? " | " + JSON.stringify(data) : ""
            }${reset}`
          );
          return null;
        },

        // ── File System: Write ────────────────────────────────────────────
        writeFile({ filePath, content }) {
          const dir = path.dirname(filePath);
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(filePath, content, "utf8");
          return `File written: ${filePath}`;
        },

        // ── File System: Read ─────────────────────────────────────────────
        readFile(filePath) {
          if (!fs.existsSync(filePath)) return null;
          return fs.readFileSync(filePath, "utf8");
        },

        // ── File System: Check Exists ─────────────────────────────────────
        fileExists(filePath) {
          return fs.existsSync(filePath);
        },

        // ── Generate Test Run ID ──────────────────────────────────────────
        generateRunId() {
          return `RUN_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 6)
            .toUpperCase()}`;
        },

        // ── Clean Directory ───────────────────────────────────────────────
        cleanDir(dirPath) {
          if (fs.existsSync(dirPath)) {
            fs.readdirSync(dirPath).forEach((file) => {
              const filePath = path.join(dirPath, file);
              if (fs.statSync(filePath).isDirectory()) {
                fs.rmSync(filePath, { recursive: true });
              } else {
                fs.unlinkSync(filePath);
              }
            });
            return `Cleaned: ${dirPath}`;
          }
          return `Directory not found: ${dirPath}`;
        },
      });

      // ── Browser Launch Options ─────────────────────────────────────────
      on("before:browser:launch", (browser, launchOptions) => {
        if (browser.name === "chrome") {
          launchOptions.args.push("--disable-dev-shm-usage");
          launchOptions.args.push("--no-sandbox");
          launchOptions.args.push("--disable-gpu");
          launchOptions.args.push("--disable-software-rasterizer");
          launchOptions.args.push("--disable-gpu-compositing");
          launchOptions.args.push("--window-size=1440,900");
        }
        return launchOptions;
      });

      // ── Load Env from File ─────────────────────────────────────────────
      const envFile = path.resolve(
        __dirname,
        `.env.${config.env.ENVIRONMENT || "staging"}`
      );
      if (fs.existsSync(envFile)) {
        require("dotenv").config({ path: envFile });
        config.env = { ...config.env, ...process.env };
      }

      return config;
    },
  },
});
