// ═══════════════════════════════════════════════════════════════════════════
//  cypress/e2e/spree/spreeLogin.cy.js
//  Spree Demo — Account Login Test Suite
//
//  Tags: @smoke @regression @spree
//  URL:  https://demo.spreecommerce.org/us/en/account
// ═══════════════════════════════════════════════════════════════════════════

import { SpreeLoginPage } from "../../pageObjects/SpreeLoginPage";
import { CypressLogger }  from "../../support/utilities/logger";

const loginPage = new SpreeLoginPage();
const logger    = new CypressLogger("SPREE_LOGIN_SUITE");

let spreeData;
before(() => {
  cy.fixture("spreeData").then((data) => { spreeData = data; });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("🛒 SPREE ACCOUNT LOGIN", { tags: ["@smoke", "@regression", "@spree"] }, () => {

  describe("📋 1. Page Load", { tags: "@smoke" }, () => {
    it("[STC001] Account login page loads and form is visible", () => {
      loginPage.visit();

      cy.logStep(1, "Verify URL contains /account");
      cy.url().should("include", "/account");

      cy.logStep(2, "Email and password inputs are visible");
      loginPage.getEmailInput().should("be.visible");
      loginPage.getPasswordInput().should("be.visible");

      cy.logStep(3, "Sign In button is visible");
      loginPage.getSignInButton().should("be.visible").and("contain.text", "Sign In");

      loginPage.takeScreenshot("STC001_page_load");
      logger.success("STC001 PASSED: Login page loaded correctly");
    });
  });


  describe("✅ 2. Successful Login", { tags: "@smoke" }, () => {
    it("[STC010] Valid credentials log in and show user info panel", () => {
      loginPage.visit();

      cy.logStep(1, "Enter valid email and password");
      loginPage.login(
        Cypress.env("spreeEmail"),
        Cypress.env("spreePassword")
      );

      cy.logStep(2, "Verify user full name is displayed");
      cy.logStep(3, "Verify user email is displayed");
      loginPage.assertLoggedInAs(
        spreeData.accountPage.expectedNameText,
        spreeData.accountPage.expectedEmailText
      );

      logger.success("STC010 PASSED: Spree login verified");
    });
  });

});
