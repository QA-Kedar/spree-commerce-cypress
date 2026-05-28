// ═══════════════════════════════════════════════════════════════════════════
//  cypress/support/e2e.js  –  Global Support Entry Point
//  Loaded automatically before every spec file.
// ═══════════════════════════════════════════════════════════════════════════

import "cypress-mochawesome-reporter/register";
import "cypress-real-events/support";
import "./commands/index";
import "./commands/loginCommands";
import "./commands/apiCommands";
import "./commands/uiHelpers";
import "./utilities/logger";

// ─── Grep / Tag Support ────────────────────────────────────────────────────
const registerCypressGrep = require("@cypress/grep");
registerCypressGrep();

// ─── Global Before Each ───────────────────────────────────────────────────
beforeEach(function () {
  // Attach test metadata to Mochawesome report
  cy.addTestContext({
    title: "Test Environment",
    value: Cypress.env("ENVIRONMENT") || "staging",
  });

  // Log test start
  cy.task("logInfo", {
    level: "INFO",
    message: `▶  TEST START: ${this.currentTest?.fullTitle()}`,
  });
});

// ─── Global After Each ────────────────────────────────────────────────────
afterEach(function () {
  const testTitle = this.currentTest?.fullTitle() || "Unknown Test";
  const state = this.currentTest?.state || "unknown";

  if (state === "failed") {
    // Auto-screenshot on failure (in addition to Cypress built-in)
    const sanitized = testTitle.replace(/[^a-z0-9]/gi, "_").substring(0, 80);
    cy.screenshot(`FAILURE_${sanitized}`, { capture: "fullPage" });

    cy.task("logInfo", {
      level: "ERROR",
      message: `✖  TEST FAILED: ${testTitle}`,
    });
  } else {
    cy.task("logInfo", {
      level: "SUCCESS",
      message: `✔  TEST PASSED: ${testTitle}`,
    });
  }
});

// ─── Global Exception Handler ─────────────────────────────────────────────
Cypress.on("uncaught:exception", (err, runnable) => {
  // Ignore non-critical third-party errors
  const ignoredErrors = [
    "ResizeObserver loop limit exceeded",
    "Script error",
    "Non-Error promise rejection",
    "ChunkLoadError",
  ];
  if (ignoredErrors.some((msg) => err.message.includes(msg))) {
    return false;
  }
  // Let other errors fail the test
  return true;
});

// ─── Accessibility Violation Handler ──────────────────────────────────────
Cypress.Commands.add("checkA11y", (context, options) => {
  cy.injectAxe();
  cy.checkA11y(
    context,
    {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa"],
      },
      ...options,
    },
    (violations) => {
      violations.forEach((v) => {
        cy.task("logInfo", {
          level: "WARN",
          message: `A11Y Violation: [${v.impact}] ${v.description}`,
          data: { id: v.id, nodes: v.nodes.length },
        });
      });
    }
  );
});
