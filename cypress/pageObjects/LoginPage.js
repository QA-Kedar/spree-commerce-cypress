// ═══════════════════════════════════════════════════════════════════════════
//  cypress/pageObjects/LoginPage.js
//  Page Object Model for Login Page
//  Target: https://the-internet.herokuapp.com/login
// ═══════════════════════════════════════════════════════════════════════════

import { BasePage } from "./BasePage";

export class LoginPage extends BasePage {
  constructor() {
    super("LoginPage");
    this.url = "/login";
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  SELECTORS  (single source of truth — change once, fix everywhere)
  // ═══════════════════════════════════════════════════════════════════════
  get selectors() {
    return {
      // Form elements
      usernameInput:   "#username",
      passwordInput:   "#password",
      loginButton:     'button[type="submit"]',

      // Feedback
      flashSuccess:    "#flash.success",
      flashError:      "#flash.error",
      flashMessage:    "#flash",

      // Page structure
      loginHeading:    "h2",
      loginForm:       "#login",
      subHeading:      "h4",

      // Footer / misc
      footer:          "#page-footer",
    };
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  ELEMENT ACCESSORS
  // ═══════════════════════════════════════════════════════════════════════
  getUsernameInput()  { return cy.get(this.selectors.usernameInput); }
  getPasswordInput()  { return cy.get(this.selectors.passwordInput); }
  getLoginButton()    { return cy.get(this.selectors.loginButton); }
  getSuccessFlash()   { return cy.get(this.selectors.flashSuccess, { timeout: 8000 }); }
  getErrorFlash()     { return cy.get(this.selectors.flashError,   { timeout: 8000 }); }
  getFlashMessage()   { return cy.get(this.selectors.flashMessage,  { timeout: 8000 }); }
  getHeading()        { return cy.get(this.selectors.loginHeading); }
  getLoginForm()      { return cy.get(this.selectors.loginForm); }

  // ═══════════════════════════════════════════════════════════════════════
  //  ACTIONS
  // ═══════════════════════════════════════════════════════════════════════
  visit() {
    this.logger.info(`Opening Login page: ${this.url}`);
    cy.visit(this.url);
    this.waitForPageLoad();
    return this;
  }

  waitForPageLoad() {
    cy.get(this.selectors.loginForm, { timeout: 15000 }).should("be.visible");
    this.logger.success("Login page loaded");
    return this;
  }

  enterUsername(username) {
    this.logger.info(`Entering username: ${username}`);
    this.getUsernameInput()
      .should("be.visible")
      .clear()
      .type(username, { delay: 40 });
    return this;
  }

  enterPassword(password) {
    this.logger.info("Entering password: [REDACTED]");
    this.getPasswordInput()
      .should("be.visible")
      .clear()
      .type(password, { delay: 40 });
    return this;
  }

  clickLoginButton() {
    this.logger.info("Clicking Login button");
    this.getLoginButton().should("be.visible").click();
    return this;
  }

  clearUsernameField() {
    this.getUsernameInput().clear();
    return this;
  }

  clearPasswordField() {
    this.getPasswordInput().clear();
    return this;
  }

  clearAllFields() {
    this.clearUsernameField();
    this.clearPasswordField();
    this.logger.info("Cleared all login form fields");
    return this;
  }

  // ─── Combined "Login" action ──────────────────────────────────────────
  login(username, password) {
    this.logger.startSection(`LOGIN: ${username}`);
    this.enterUsername(username);
    this.enterPassword(password);
    this.takeScreenshot("before_submit");
    this.clickLoginButton();
    return this;
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  ASSERTIONS
  // ═══════════════════════════════════════════════════════════════════════
  assertOnLoginPage() {
    this.assertUrl("login");
    this.getLoginForm().should("be.visible");
    this.logger.success("Confirmed: on Login page");
    return this;
  }

  assertLoginSuccess(expectedMessage = "You logged into a secure area!") {
    this.getSuccessFlash()
      .should("be.visible")
      .and("contain.text", expectedMessage);
    this.assertUrl("secure");
    this.logger.success(`Login success verified: "${expectedMessage}"`);
    this.takeScreenshot("login_success");
    return this;
  }

  assertLoginFailure(expectedMessage) {
    this.getErrorFlash()
      .should("be.visible")
      .and("contain.text", expectedMessage);
    this.assertUrl("login");
    this.logger.info(`Login failure verified: "${expectedMessage}"`);
    this.takeScreenshot("login_failure");
    return this;
  }

  assertUsernameFieldEmpty() {
    this.getUsernameInput().should("have.value", "");
    return this;
  }

  assertPasswordFieldEmpty() {
    this.getPasswordInput().should("have.value", "");
    return this;
  }

  assertLoginButtonVisible() {
    this.getLoginButton()
      .should("be.visible")
      .and("contain.text", "Login");
    return this;
  }

  assertPageHeading(expectedText = "Login Page") {
    this.getHeading().should("contain.text", expectedText);
    return this;
  }

  assertUsernameInputType() {
    this.getUsernameInput().should("have.attr", "type", "text");
    return this;
  }

  assertPasswordInputType() {
    this.getPasswordInput().should("have.attr", "type", "password");
    return this;
  }
}
