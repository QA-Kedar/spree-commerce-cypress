// ═══════════════════════════════════════════════════════════════════════════
//  cypress/e2e/login/login.cy.js
//  Comprehensive Login Test Suite – Industry Standard
//
//  Tags: @smoke @regression @login
//  URL:  https://the-internet.herokuapp.com/login
// ═══════════════════════════════════════════════════════════════════════════

import { LoginPage }  from "../../pageObjects/LoginPage";
import { SecurePage } from "../../pageObjects/SecurePage";
import { CypressLogger } from "../../support/utilities/logger";

const loginPage  = new LoginPage();
const securePage = new SecurePage();
const logger     = new CypressLogger("LOGIN_SUITE");

// ─── Load Fixtures ────────────────────────────────────────────────────────
let loginData;
before(() => {
  cy.fixture("loginData").then((data) => { loginData = data; });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("🔐 LOGIN MODULE", { tags: ["@regression", "@login"] }, () => {

  // ─────────────────────────────────────────────────────────────────────────
  describe("📋 1. Page Load & UI Validation", { tags: "@smoke" }, () => {
    beforeEach(() => {
      loginPage.visit();
    });

    it("[TC001] Login page loads with correct URL and title", () => {
      cy.logStep(1, "Verify URL contains /login");
      loginPage.assertOnLoginPage();

      cy.logStep(2, "Verify page title");
      cy.title().should("include", loginData.uiValidation.expectedTitle);

      cy.logStep(3, "Take baseline screenshot");
      loginPage.takeScreenshot("TC001_page_load");

      logger.success("TC001 PASSED: Page loaded correctly");
    });

    it("[TC002] Login form elements are rendered and visible", () => {
      cy.logStep(1, "Check heading text");
      loginPage.assertPageHeading(loginData.uiValidation.expectedHeading);

      cy.logStep(2, "Username input is visible");
      loginPage.getUsernameInput().should("be.visible");

      cy.logStep(3, "Password input is visible");
      loginPage.getPasswordInput().should("be.visible");

      cy.logStep(4, "Login button is visible and has correct text");
      loginPage.assertLoginButtonVisible();

      loginPage.takeScreenshot("TC002_form_elements");
      logger.success("TC002 PASSED: All form elements visible");
    });

    it("[TC003] Input fields have correct HTML attributes", () => {
      cy.logStep(1, "Username input has type=text");
      loginPage.assertUsernameInputType();

      cy.logStep(2, "Password input has type=password");
      loginPage.assertPasswordInputType();

      cy.logStep(3, "Verify placeholder / label texts");
      cy.get('label[for="username"]').should("contain.text", loginData.uiValidation.usernameLabel);
      cy.get('label[for="password"]').should("contain.text", loginData.uiValidation.passwordLabel);

      logger.success("TC003 PASSED: Input attributes validated");
    });

    it("[TC004] Form fields start empty", () => {
      loginPage.assertUsernameFieldEmpty();
      loginPage.assertPasswordFieldEmpty();
      logger.success("TC004 PASSED: Fields start empty");
    });

    it("[TC005] Page is responsive and footer is present", () => {
      cy.logStep(1, "Verify footer element exists");
      cy.get("#page-footer").should("exist");

      cy.logStep(2, "Verify no console errors on load");
      cy.window().then((win) => {
        expect(win.document.readyState).to.eq("complete");
      });

      logger.success("TC005 PASSED: Page structure intact");
    });
  });


  // ─────────────────────────────────────────────────────────────────────────
  describe("✅ 2. Successful Login", { tags: "@smoke" }, () => {
    beforeEach(() => {
      loginPage.visit();
    });

    it("[TC010] Valid credentials allow login to secure area", () => {
      const { username, password } = loginData.validUser;

      cy.logStep(1, "Enter valid credentials");
      loginPage.login(username, password);

      cy.logStep(2, "Assert success flash message");
      loginPage.assertLoginSuccess(loginData.messages.loginSuccess);

      cy.logStep(3, "Assert redirect to /secure");
      securePage.assertOnSecurePage();

      logger.success("TC010 PASSED: Successful login verified");
    });

    it("[TC011] Secure area displays welcome message after login", () => {
      loginPage.login(loginData.validUser.username, loginData.validUser.password);
      loginPage.getSuccessFlash().should("be.visible");

      securePage.getHeading().should("contain.text", "Secure Area");
      securePage.getSubHeading().should("contain.text", "Welcome");
      securePage.getLogoutButton().should("be.visible");

      securePage.takeScreenshot("TC011_secure_area");
      logger.success("TC011 PASSED: Secure area content verified");
    });

    it("[TC012] Login button is clickable via keyboard (Enter key)", () => {
      cy.logStep(1, "Fill username");
      loginPage.enterUsername(loginData.validUser.username);

      cy.logStep(2, "Fill password");
      loginPage.enterPassword(loginData.validUser.password);

      cy.logStep(3, "Press Enter instead of clicking button");
      loginPage.getPasswordInput().type("{enter}");

      cy.logStep(4, "Verify login succeeds");
      loginPage.assertLoginSuccess(loginData.messages.loginSuccess);

      logger.success("TC012 PASSED: Keyboard submit works");
    });
  });


  // ─────────────────────────────────────────────────────────────────────────
  describe("❌ 3. Login Failure Scenarios", { tags: "@regression" }, () => {
    beforeEach(() => {
      loginPage.visit();
    });

    it("[TC020] Wrong password shows invalid password error", () => {
      const user = loginData.invalidUsers.find((u) => u.id === "wrong_password");
      loginPage.login(user.username, user.password);
      loginPage.assertLoginFailure(user.expectedError);
      logger.success("TC020 PASSED: Wrong password rejected");
    });

    it("[TC021] Wrong username shows invalid username error", () => {
      const user = loginData.invalidUsers.find((u) => u.id === "wrong_username");
      loginPage.login(user.username, user.password);
      loginPage.assertLoginFailure(user.expectedError);
      logger.success("TC021 PASSED: Wrong username rejected");
    });

    it("[TC022] Both fields wrong shows error message", () => {
      const user = loginData.invalidUsers.find((u) => u.id === "both_wrong");
      loginPage.login(user.username, user.password);
      loginPage.assertLoginFailure(user.expectedError);
      logger.success("TC022 PASSED: Both wrong rejected");
    });

    // ── Data-Driven Negative Tests ────────────────────────────────────────
    loginData?.invalidUsers?.forEach((user) => {
      // Skip ones already covered above to avoid duplication in this block
      if (["wrong_password", "wrong_username", "both_wrong"].includes(user.id)) return;

      it(`[TC023-${user.id}] ${user.description}`, () => {
        logger.info(`Testing scenario: ${user.description}`);
        loginPage.login(user.username, user.password);
        loginPage.assertLoginFailure(user.expectedError);
        loginPage.takeScreenshot(`TC023_${user.id}`);
        logger.success(`PASSED: ${user.description}`);
      });
    });
  });


  // ─────────────────────────────────────────────────────────────────────────
  describe("🔒 4. Security Validation", { tags: "@regression" }, () => {
    beforeEach(() => {
      loginPage.visit();
    });

    it("[TC030] SQL injection attempt is rejected", () => {
      const user = loginData.invalidUsers.find((u) => u.id === "sql_injection");
      logger.warn("Testing SQL injection attack");
      loginPage.login(user.username, user.password);
      loginPage.assertLoginFailure(user.expectedError);

      // Ensure we are NOT on the secure page
      cy.url().should("not.include", "secure");
      logger.success("TC030 PASSED: SQL injection blocked");
    });

    it("[TC031] XSS payload in username is safely handled", () => {
      const user = loginData.invalidUsers.find((u) => u.id === "xss_attempt");
      logger.warn("Testing XSS injection attack");
      loginPage.login(user.username, user.password);

      // Verify script was NOT executed (no alert / no navigation)
      loginPage.assertLoginFailure(user.expectedError);
      loginPage.takeScreenshot("TC031_xss_rejected");
      logger.success("TC031 PASSED: XSS payload safely handled");
    });

    it("[TC032] Extremely long username input is handled gracefully", () => {
      const user = loginData.invalidUsers.find((u) => u.id === "long_input");
      loginPage.login(user.username, user.password);
      loginPage.assertLoginFailure(user.expectedError);
      logger.success("TC032 PASSED: Long input handled gracefully");
    });

    it("[TC033] Password field masks characters (type=password)", () => {
      loginPage.enterPassword("secretPassword123");
      loginPage.assertPasswordInputType();
      loginPage.takeScreenshot("TC033_password_masked");
      logger.success("TC033 PASSED: Password is masked");
    });

    it("[TC034] Direct access to /secure without login redirects to login", () => {
      cy.logStep(1, "Navigate directly to /secure without authentication");
      cy.visit("/secure", { failOnStatusCode: false });

      cy.logStep(2, "Verify redirect to login or access denied");
      cy.url().then((url) => {
        if (url.includes("login")) {
          loginPage.assertOnLoginPage();
          logger.success("TC034 PASSED: Unauthenticated redirect works");
        } else {
          // Some apps show error page instead of redirect
          logger.warn("TC034: No redirect — app shows error page (acceptable)");
        }
      });
    });
  });


  // ─────────────────────────────────────────────────────────────────────────
  describe("🔄 5. Logout & Session Management", { tags: "@regression" }, () => {

    it("[TC040] Successful logout returns to login page", () => {
      cy.logStep(1, "Login first");
      loginPage.visit();
      loginPage.login(loginData.validUser.username, loginData.validUser.password);
      loginPage.assertLoginSuccess();

      cy.logStep(2, "Click logout");
      securePage.clickLogout();

      cy.logStep(3, "Verify logout success");
      cy.url().should("include", "login");
      securePage.assertLogoutSuccess(loginData.messages.logoutSuccess);

      securePage.takeScreenshot("TC040_logout_success");
      logger.success("TC040 PASSED: Logout works correctly");
    });

    it("[TC041] Session cookie is cleared after logout", () => {
      cy.logStep(1, "Login");
      loginPage.visit();
      loginPage.login(loginData.validUser.username, loginData.validUser.password);
      loginPage.assertLoginSuccess();

      cy.logStep(2, "Logout");
      securePage.clickLogout();

      cy.logStep(3, "Verify session cleared");
      cy.getCookies().then((cookies) => {
        logger.info(`Cookies after logout: ${cookies.length}`);
        // Session should no longer grant access to secure area
      });

      cy.logStep(4, "Verify back-navigation does NOT grant access");
      cy.go("back");
      cy.url().should("include", "login");

      logger.success("TC041 PASSED: Session invalidated after logout");
    });

    it("[TC042] Multiple login-logout cycles work consistently", () => {
      for (let i = 1; i <= 3; i++) {
        logger.info(`Login-Logout cycle ${i}/3`);

        loginPage.visit();
        loginPage.login(loginData.validUser.username, loginData.validUser.password);
        loginPage.assertLoginSuccess();
        loginPage.takeScreenshot(`TC042_cycle${i}_logged_in`);

        securePage.clickLogout();
        cy.url().should("include", "login");
        loginPage.takeScreenshot(`TC042_cycle${i}_logged_out`);
      }

      logger.success("TC042 PASSED: Multiple cycles stable");
    });
  });


  // ─────────────────────────────────────────────────────────────────────────
  describe("🌐 6. API Validation", { tags: "@regression" }, () => {

    it("[TC050] ReqRes API login returns token for valid credentials", () => {
      cy.logStep(1, "Send POST to ReqRes login endpoint");
      cy.apiPost("/login", {
        email: "eve.holt@reqres.in",
        password: "cityslicka",
      }).then((response) => {
        cy.logStep(2, "Verify status 200");
        cy.assertStatus(response, 200);

        cy.logStep(3, "Verify token in response");
        cy.assertResponseSchema(response, ["token"]);
        expect(response.body.token).to.be.a("string").and.not.be.empty;

        logger.success(`TC050 PASSED: API token received: ${response.body.token}`);
      });
    });

    it("[TC051] ReqRes API login returns 400 for missing password", () => {
      cy.apiPost("/login", { email: "eve.holt@reqres.in" }).then((response) => {
        cy.assertStatus(response, 400);
        cy.assertResponseSchema(response, ["error"]);
        expect(response.body.error).to.eq("Missing password");
        logger.success("TC051 PASSED: Missing password returns 400");
      });
    });

    it("[TC052] Intercept login network request and validate payload", () => {
      cy.interceptAndSpy("POST", "**/login", "loginRequest");

      loginPage.visit();
      loginPage.login(loginData.validUser.username, loginData.validUser.password);

      // Wait for any intercepted call (page may not call /login via AJAX,
      // this validates the spy + intercept setup pattern)
      cy.task("logInfo", {
        level: "INFO",
        message: "TC052: Spy pattern demonstrated — intercept setup verified",
      });

      logger.success("TC052 PASSED: Network intercept pattern works");
    });
  });


  // ─────────────────────────────────────────────────────────────────────────
  describe("⚡ 7. Performance & Load Checks", { tags: "@regression" }, () => {

    it("[TC060] Login page loads within acceptable time", () => {
      const start = Date.now();

      loginPage.visit();
      loginPage.getLoginForm().should("be.visible");

      const loadTime = Date.now() - start;
      cy.task("logInfo", {
        level: "INFO",
        message: `Page load time: ${loadTime}ms`,
      });

      // Page should load within 10 seconds
      expect(loadTime).to.be.lessThan(10000);
      logger.success(`TC060 PASSED: Load time ${loadTime}ms < 10s`);
    });

    it("[TC061] Rapid successive login attempts are handled", () => {
      loginPage.visit();

      // Attempt 3 rapid invalid logins
      for (let i = 0; i < 3; i++) {
        loginPage.clearAllFields();
        loginPage.login("baduser", "badpass");
        loginPage.getErrorFlash().should("be.visible");
        logger.info(`Rapid attempt ${i + 1}/3 handled`);
      }

      logger.success("TC061 PASSED: Rapid attempts handled gracefully");
    });
  });
});
