// ═══════════════════════════════════════════════════════════════════════════
//  cypress/pageObjects/BasePage.js
//  Abstract base class for all Page Objects (POM pattern)
// ═══════════════════════════════════════════════════════════════════════════

import { CypressLogger } from "../support/utilities/logger";

export class BasePage {
  constructor(pageName = "Base") {
    this.pageName = pageName;
    this.logger = new CypressLogger(pageName);
  }

  // ─── Navigation ─────────────────────────────────────────────────────────
  visit(path = "") {
    const url = path || this.url || "/";
    this.logger.info(`Visiting: ${url}`);
    cy.visit(url);
    cy.waitForPageLoad();
    return this;
  }

  // ─── Element Getters ────────────────────────────────────────────────────
  getElement(selector) {
    return cy.get(selector).should("exist");
  }

  getVisibleElement(selector) {
    return cy.get(selector).should("be.visible");
  }

  getByTestId(testId) {
    return cy.get(`[data-testid="${testId}"]`).should("exist");
  }

  // ─── Interactions ────────────────────────────────────────────────────────
  clickElement(selector) {
    this.logger.debug(`Clicking: ${selector}`);
    return cy.get(selector).should("be.visible").click();
  }

  fillInput(selector, value) {
    this.logger.debug(`Filling input "${selector}" with value`);
    return cy.get(selector).should("be.visible").clear().type(value, { delay: 30 });
  }

  // ─── Assertions ─────────────────────────────────────────────────────────
  assertVisible(selector) {
    cy.get(selector).should("be.visible");
    return this;
  }

  assertText(selector, text) {
    cy.get(selector).should("contain.text", text);
    return this;
  }

  assertUrl(partialUrl) {
    cy.url().should("include", partialUrl);
    this.logger.info(`URL contains: ${partialUrl}`);
    return this;
  }

  // ─── Screenshot ─────────────────────────────────────────────────────────
  takeScreenshot(label) {
    const name = `${this.pageName}_${label}`;
    cy.captureScreenshot(name);
    return this;
  }

  // ─── Wait Helpers ────────────────────────────────────────────────────────
  waitFor(selector, timeout = 10000) {
    return cy.get(selector, { timeout }).should("be.visible");
  }

  waitForText(selector, text, timeout = 10000) {
    return cy.get(selector, { timeout }).should("contain.text", text);
  }
}
