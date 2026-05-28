// ═══════════════════════════════════════════════════════════════════════════
//  cypress/pageObjects/SpreeLoginPage.js
//  Page Object Model for Spree Demo Account / Login Page
//  Target: https://demo.spreecommerce.org/us/en/account
// ═══════════════════════════════════════════════════════════════════════════

import { BasePage } from "./BasePage";

export class SpreeLoginPage extends BasePage {
  constructor() {
    super("SpreeLoginPage");
    this.url = "https://demo.spreecommerce.org/us/en/account";
  }

  get selectors() {
    return {
      emailInput:    'input#email[type="email"]',
      passwordInput: 'input#password[type="password"]',
      signInButton:  'button[type="submit"]',
      // Post-login user info panel
      userFullName:  'div.p-4.border-b p.font-medium.text-gray-900',
      userEmail:     'div.p-4.border-b p.text-sm.text-gray-500',
    };
  }

  // ─── Element Accessors ───────────────────────────────────────────────────
  getEmailInput()    { return cy.get(this.selectors.emailInput); }
  getPasswordInput() { return cy.get(this.selectors.passwordInput); }
  getSignInButton()  { return cy.get(this.selectors.signInButton); }
  getUserFullName()  { return cy.get(this.selectors.userFullName, { timeout: 10000 }); }
  getUserEmail()     { return cy.get(this.selectors.userEmail, { timeout: 10000 }); }

  // ─── Actions ─────────────────────────────────────────────────────────────
  visit() {
    this.logger.info(`Opening Spree account page: ${this.url}`);
    cy.visit(this.url);
    this.waitForLoginForm();
    return this;
  }

  waitForLoginForm() {
    cy.get(this.selectors.emailInput, { timeout: 15000 }).should("be.visible");
    this.logger.success("Spree login form loaded");
    return this;
  }

  enterEmail(email) {
    this.logger.info(`Entering email: ${email}`);
    this.getEmailInput().clear().type(email, { delay: 30 });
    return this;
  }

  enterPassword(password) {
    this.logger.info("Entering password: [REDACTED]");
    this.getPasswordInput().clear().type(password, { delay: 30 });
    return this;
  }

  clickSignIn() {
    this.logger.info("Clicking Sign In button");
    this.getSignInButton().should("be.visible").click();
    return this;
  }

  login(email, password) {
    this.logger.startSection(`SPREE LOGIN: ${email}`);
    this.enterEmail(email);
    this.enterPassword(password);
    this.takeScreenshot("before_submit");
    this.clickSignIn();
    return this;
  }

  // ─── Assertions ──────────────────────────────────────────────────────────
  assertLoggedInAs(fullName, email) {
    this.getUserFullName()
      .should("be.visible")
      .and("contain.text", fullName);
    this.getUserEmail()
      .should("be.visible")
      .and("contain.text", email);
    this.logger.success(`Verified logged in as: ${fullName} / ${email}`);
    this.takeScreenshot("login_success");
    return this;
  }
}
