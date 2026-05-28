// ═══════════════════════════════════════════════════════════════════════════
//  cypress/support/commands/uiHelpers.js
//  Visual & interaction helpers
// ═══════════════════════════════════════════════════════════════════════════

// ─── Scroll To Element ────────────────────────────────────────────────────
Cypress.Commands.add("scrollToElement", (selector) => {
  cy.get(selector).scrollIntoView().should("be.visible");
});

// ─── Drag & Drop ──────────────────────────────────────────────────────────
Cypress.Commands.add("dragAndDrop", (sourceSelector, targetSelector) => {
  cy.get(sourceSelector).realMouseDown({ button: "left" });
  cy.get(targetSelector).realMouseMove(0, 0).realMouseUp();
});

// ─── Hover ────────────────────────────────────────────────────────────────
Cypress.Commands.add("hoverElement", (selector) => {
  cy.get(selector).realHover();
});

// ─── Select Dropdown Option ───────────────────────────────────────────────
Cypress.Commands.add("selectOption", (selector, value) => {
  cy.get(selector).should("be.visible").select(value);
  cy.task("logInfo", {
    level: "INFO",
    message: `Selected option: ${value} from ${selector}`,
  });
});

// ─── Table Row Count ──────────────────────────────────────────────────────
Cypress.Commands.add("assertTableRowCount", (tableSelector, expectedCount) => {
  cy.get(`${tableSelector} tbody tr`).should("have.length", expectedCount);
});

// ─── Assert Element CSS ───────────────────────────────────────────────────
Cypress.Commands.add("assertCSSProperty", (selector, property, value) => {
  cy.get(selector).should("have.css", property, value);
});

// ─── Force Visible and Click ──────────────────────────────────────────────
Cypress.Commands.add("forceClick", (selector) => {
  cy.get(selector).click({ force: true });
});

// ─── Check Checkbox ───────────────────────────────────────────────────────
Cypress.Commands.add("checkBox", (selector) => {
  cy.get(selector).check({ force: true }).should("be.checked");
});

// ─── Uncheck Checkbox ─────────────────────────────────────────────────────
Cypress.Commands.add("uncheckBox", (selector) => {
  cy.get(selector).uncheck({ force: true }).should("not.be.checked");
});

// ─── Assert Element Count ─────────────────────────────────────────────────
Cypress.Commands.add("assertElementCount", (selector, count) => {
  cy.get(selector).should("have.length", count);
  cy.task("logInfo", {
    level: "INFO",
    message: `Verified ${count} elements match: ${selector}`,
  });
});

// ─── Type with Verification ───────────────────────────────────────────────
Cypress.Commands.add("typeAndVerify", (selector, value) => {
  cy.get(selector).clear().type(value).should("have.value", value);
});

// ─── Assert Page Title ────────────────────────────────────────────────────
Cypress.Commands.add("assertPageTitle", (expectedTitle) => {
  cy.title().should("include", expectedTitle);
  cy.task("logInfo", {
    level: "INFO",
    message: `Page title contains: "${expectedTitle}"`,
  });
});

// ─── Network Idle Wait ────────────────────────────────────────────────────
Cypress.Commands.add("waitForNetworkIdle", (timeout = 5000) => {
  cy.wait(timeout);
});
