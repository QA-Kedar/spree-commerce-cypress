// ═══════════════════════════════════════════════════════════════════════════
//  cypress/support/utilities/logger.js
//  Structured in-browser logging utility
// ═══════════════════════════════════════════════════════════════════════════

const LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3, SUCCESS: 4 };
const ICONS = {
  DEBUG: "🔍",
  INFO: "ℹ️ ",
  WARN: "⚠️ ",
  ERROR: "❌",
  SUCCESS: "✅",
};

class CypressLogger {
  constructor(context = "Test") {
    this.context = context;
    this.currentLevel = LOG_LEVELS[Cypress.env("LOG_LEVEL")?.toUpperCase() || "INFO"] ?? 1;
  }

  _shouldLog(level) {
    return LOG_LEVELS[level] >= this.currentLevel;
  }

  _format(level, message, data) {
    const ts = new Date().toISOString().split("T")[1].split(".")[0];
    return `${ICONS[level]} [${ts}] [${this.context}] ${message}${
      data ? " → " + JSON.stringify(data) : ""
    }`;
  }

  info(message, data) {
    if (!this._shouldLog("INFO")) return;
    cy.log(this._format("INFO", message, data));
    cy.task("logInfo", { level: "INFO", message: `[${this.context}] ${message}`, data });
  }

  success(message, data) {
    if (!this._shouldLog("SUCCESS")) return;
    cy.log(this._format("SUCCESS", message, data));
    cy.task("logInfo", { level: "SUCCESS", message: `[${this.context}] ${message}`, data });
  }

  warn(message, data) {
    if (!this._shouldLog("WARN")) return;
    cy.log(this._format("WARN", message, data));
    cy.task("logInfo", { level: "WARN", message: `[${this.context}] ${message}`, data });
  }

  error(message, data) {
    cy.log(this._format("ERROR", message, data));
    cy.task("logInfo", { level: "ERROR", message: `[${this.context}] ${message}`, data });
  }

  debug(message, data) {
    if (!this._shouldLog("DEBUG")) return;
    cy.log(this._format("DEBUG", message, data));
  }

  step(stepNumber, description) {
    const msg = `Step ${stepNumber}: ${description}`;
    cy.log(`🔷 ${msg}`);
    cy.task("logInfo", { level: "INFO", message: msg });
  }

  startSection(title) {
    const bar = "─".repeat(50);
    cy.task("logInfo", { level: "INFO", message: `\n${bar}\n  ${title}\n${bar}` });
  }
}

// ─── Singleton factory ────────────────────────────────────────────────────
Cypress.Commands.add("getLogger", (context) => {
  return new CypressLogger(context);
});

// ─── Export for direct use in page objects ────────────────────────────────
export { CypressLogger };

// ─── Global log shorthand ─────────────────────────────────────────────────
Cypress.Commands.add("logStep", (step, description) => {
  const logger = new CypressLogger("STEP");
  logger.step(step, description);
});
