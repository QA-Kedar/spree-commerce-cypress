// ═══════════════════════════════════════════════════════════════════════════
//  cypress/support/commands/index.js  –  Command Registry
// ═══════════════════════════════════════════════════════════════════════════

// ─── Navigation ───────────────────────────────────────────────────────────
Cypress.Commands.add("navigateTo", (path = "") => {
  const url = path ? `${Cypress.config("baseUrl")}/${path}` : Cypress.config("baseUrl");
  cy.task("logInfo", { level: "INFO", message: `Navigating to: ${url}` });
  cy.visit(url);
  cy.waitForPageLoad();
});

// ─── Page Load Wait ───────────────────────────────────────────────────────
Cypress.Commands.add("waitForPageLoad", () => {
  cy.window().its("document.readyState").should("eq", "complete");
});

// ─── Smart Type (clears first) ────────────────────────────────────────────
Cypress.Commands.add("smartType", (selector, value, options = {}) => {
  cy.get(selector)
    .should("be.visible")
    .clear()
    .type(value, { delay: 30, ...options });
});

// ─── Safe Click ───────────────────────────────────────────────────────────
Cypress.Commands.add("safeClick", (selector) => {
  cy.get(selector)
    .should("be.visible")
    .should("not.be.disabled")
    .click();
});

// ─── Assert Toast / Flash Message ─────────────────────────────────────────
Cypress.Commands.add("assertFlashMessage", (type, text) => {
  const selector =
    type === "success"
      ? '[data-testid="flash-success"], .flash.success, #flash'
      : '[data-testid="flash-error"], .flash.error, #flash';
  cy.get(selector).should("be.visible").and("contain.text", text);
});

// ─── Screenshot with Label ────────────────────────────────────────────────
Cypress.Commands.add("captureScreenshot", (label) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  cy.screenshot(`${label}_${timestamp}`, { capture: "fullPage" });
  cy.task("logInfo", { level: "INFO", message: `📸 Screenshot: ${label}` });
});

// ─── Add Context to Report ────────────────────────────────────────────────
Cypress.Commands.add("addTestContext", ({ title, value }) => {
  cy.once("test:after:run", (test, runnable) => {
    addContext({ test }, { title, value });
  });
});

// ─── Wait for Element with Retry ──────────────────────────────────────────
Cypress.Commands.add("waitForElement", (selector, timeout = 10000) => {
  cy.get(selector, { timeout }).should("exist").and("be.visible");
});

// ─── Verify URL Contains ──────────────────────────────────────────────────
Cypress.Commands.add("verifyUrl", (partialUrl) => {
  cy.url().should("include", partialUrl);
  cy.task("logInfo", {
    level: "INFO",
    message: `URL verified: contains '${partialUrl}'`,
  });
});

// ─── Local Storage Helpers ────────────────────────────────────────────────
Cypress.Commands.add("setLocalStorage", (key, value) => {
  cy.window().then((win) => win.localStorage.setItem(key, JSON.stringify(value)));
});

Cypress.Commands.add("getLocalStorage", (key) => {
  return cy.window().then((win) => {
    const item = win.localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  });
});

// ─── Cookie Helpers ───────────────────────────────────────────────────────
Cypress.Commands.add("preserveAuthCookies", () => {
  const authCookies = ["session_id", "auth_token", "remember_me"];
  authCookies.forEach((name) => {
    cy.getCookie(name).then((cookie) => {
      if (cookie) cy.setCookie(name, cookie.value);
    });
  });
});
