// ═══════════════════════════════════════════════════════════════════════════
//  cypress/e2e/login/login.smoke.cy.js
//  Quick Smoke Suite — run before full regression
//  Tags: @smoke
// ═══════════════════════════════════════════════════════════════════════════

import { LoginPage }  from "../../pageObjects/LoginPage";
import { SecurePage } from "../../pageObjects/SecurePage";
import { CypressLogger } from "../../support/utilities/logger";

const loginPage  = new LoginPage();
const securePage = new SecurePage();
const logger     = new CypressLogger("SMOKE");

describe("🚀 LOGIN SMOKE SUITE", { tags: "@smoke" }, () => {
  before(() => {
    logger.startSection("SMOKE TEST RUN — LOGIN");
  });

  it("[SMOKE-01] App is reachable and login page loads", () => {
    loginPage.visit();
    loginPage.assertOnLoginPage();
    loginPage.takeScreenshot("SMOKE01_page_loaded");
    logger.success("SMOKE-01 PASSED");
  });

  it("[SMOKE-02] Happy path: valid login → secure area → logout", () => {
    loginPage.visit();
    loginPage.login(
      Cypress.env("defaultUser").username,
      Cypress.env("defaultUser").password
    );
    loginPage.assertLoginSuccess();
    securePage.assertOnSecurePage();
    securePage.clickLogout();
    cy.url().should("include", "login");
    logger.success("SMOKE-02 PASSED: Full login flow verified");
  });

  it("[SMOKE-03] Invalid login shows error message", () => {
    loginPage.visit();
    loginPage.login("invalid_user", "invalid_pass");
    loginPage.getErrorFlash().should("be.visible");
    cy.url().should("include", "login");
    logger.success("SMOKE-03 PASSED: Error handling works");
  });
});
