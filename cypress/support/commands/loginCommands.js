// ═══════════════════════════════════════════════════════════════════════════
//  cypress/support/commands/loginCommands.js
//  Domain-specific commands for Login functionality
// ═══════════════════════════════════════════════════════════════════════════

import { LoginPage } from "../../pageObjects/LoginPage";

const loginPage = new LoginPage();

// ─── UI Login ─────────────────────────────────────────────────────────────
Cypress.Commands.add("loginViaUI", (username, password) => {
  cy.task("logInfo", {
    level: "INFO",
    message: `Attempting UI login for user: ${username}`,
  });

  loginPage.visit();
  loginPage.enterUsername(username);
  loginPage.enterPassword(password);
  loginPage.clickLoginButton();

  cy.task("logInfo", {
    level: "INFO",
    message: "Login form submitted",
  });
});

// ─── API Login (fast path for test setup) ────────────────────────────────
Cypress.Commands.add("loginViaAPI", (username, password) => {
  cy.task("logInfo", {
    level: "INFO",
    message: `API login for: ${username}`,
  });

  cy.request({
    method: "POST",
    url: `${Cypress.env("apiBaseUrl")}/login`,
    body: { email: username, password },
    failOnStatusCode: false,
  }).then((response) => {
    cy.task("logInfo", {
      level: response.status === 200 ? "SUCCESS" : "WARN",
      message: `API Login response: ${response.status}`,
      data: { token: response.body?.token || "none" },
    });
    return response;
  });
});

// ─── Session-based Login (efficient re-use) ───────────────────────────────
Cypress.Commands.add("loginWithSession", (username, password) => {
  cy.session(
    [username, password],
    () => {
      cy.loginViaUI(username, password);
      // Verify session was established
      cy.url().should("not.include", "login");
    },
    {
      validate() {
        // Quick validation that session is still valid
        cy.getCookies().should("not.be.empty");
      },
      cacheAcrossSpecs: false,
    }
  );
});

// ─── Logout ───────────────────────────────────────────────────────────────
Cypress.Commands.add("logout", () => {
  cy.task("logInfo", { level: "INFO", message: "Logging out..." });
  cy.clearCookies();
  cy.clearLocalStorage();
  cy.task("logInfo", { level: "SUCCESS", message: "Logged out successfully" });
});

// ─── Assert Logged In ─────────────────────────────────────────────────────
Cypress.Commands.add("assertLoggedIn", () => {
  loginPage.getSuccessFlash().should("be.visible");
  cy.url().should("include", "secure");
  cy.task("logInfo", {
    level: "SUCCESS",
    message: "Login verified: user is authenticated",
  });
});

// ─── Assert Login Failed ──────────────────────────────────────────────────
Cypress.Commands.add("assertLoginFailed", (expectedMessage) => {
  loginPage.getErrorFlash().should("be.visible").and("contain.text", expectedMessage);
  cy.url().should("include", "login");
  cy.task("logInfo", {
    level: "INFO",
    message: `Login rejection confirmed: "${expectedMessage}"`,
  });
});
