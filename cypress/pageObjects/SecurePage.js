// ═══════════════════════════════════════════════════════════════════════════
//  cypress/pageObjects/SecurePage.js
//  Page Object for Secure Area (post-login)
// ═══════════════════════════════════════════════════════════════════════════

import { BasePage } from "./BasePage";

export class SecurePage extends BasePage {
  constructor() {
    super("SecurePage");
    this.url = "/secure";
  }

  get selectors() {
    return {
      heading:       "h2",
      subHeading:    "h4",
      logoutButton:  "a.button",
      flashMessage:  "#flash",
      contentArea:   "#content",
    };
  }

  getHeading()      { return cy.get(this.selectors.heading); }
  getSubHeading()   { return cy.get(this.selectors.subHeading); }
  getLogoutButton() { return cy.get(this.selectors.logoutButton); }
  getFlashMessage() { return cy.get(this.selectors.flashMessage); }

  clickLogout() {
    this.logger.info("Clicking Logout button");
    this.getLogoutButton().should("be.visible").click();
    return this;
  }

  assertOnSecurePage() {
    this.assertUrl("secure");
    this.getHeading().should("contain.text", "Secure Area");
    this.getSubHeading().should("contain.text", "Welcome");
    this.logger.success("Confirmed: on Secure page");
    this.takeScreenshot("secure_page_loaded");
    return this;
  }

  assertLogoutSuccess(expectedMessage = "You have been logged out") {
    cy.get(this.selectors.flashMessage, { timeout: 8000 })
      .should("be.visible")
      .and("contain.text", expectedMessage);
    this.logger.success("Logout confirmed");
    return this;
  }
}
