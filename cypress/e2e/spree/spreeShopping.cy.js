// ═══════════════════════════════════════════════════════════════════════════
//  cypress/e2e/spree/spreeShopping.cy.js
//  Spree Demo — End-to-End Shopping Flow
//
//  Flow: Login → Home → Product → Color → Qty → Add to Cart → Checkout → Place Order
//  Tags: @smoke @regression @spree @shopping
// ═══════════════════════════════════════════════════════════════════════════

import { SpreeLoginPage }    from "../../pageObjects/SpreeLoginPage";
import { SpreeProductPage }  from "../../pageObjects/SpreeProductPage";
import { SpreeCheckoutPage } from "../../pageObjects/SpreeCheckoutPage";
import { CypressLogger }     from "../../support/utilities/logger";

const loginPage    = new SpreeLoginPage();
const productPage  = new SpreeProductPage();
const checkoutPage = new SpreeCheckoutPage();
const logger       = new CypressLogger("SPREE_SHOPPING");

let spreeData;
before(() => {
  cy.fixture("spreeData").then((data) => { spreeData = data; });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("🛍️ SPREE SHOPPING FLOW", { tags: ["@smoke", "@regression", "@spree", "@shopping"] }, () => {

  // ── Session-cached login — runs once, reused across all tests ─────────────
  beforeEach(() => {
    cy.session(
      "spree_user",
      () => {
        loginPage.visit();
        loginPage.login(
          Cypress.env("spreeEmail"),
          Cypress.env("spreePassword")
        );
        // Wait until logged in (user panel visible)
        cy.get('div.p-4.border-b p.font-medium.text-gray-900', { timeout: 15000 })
          .should("be.visible");
      },
      { cacheAcrossSpecs: true }
    );
  });

  // ─────────────────────────────────────────────────────────────────────────
  it("[SSP001] Full shopping flow — login, select product, configure, add to cart, checkout, place order", () => {

    // ── Step 1: Navigate to home ────────────────────────────────────────────
    cy.logStep(1, "Navigate to Spree home page");
    productPage.visitHome();
    cy.url().should("include", "/us/en");

    // ── Step 2: Click on Automatic Espresso Machine ─────────────────────────
    cy.logStep(2, `Click product: ${spreeData.product.name}`);
    productPage.clickProductCard(spreeData.product.href);
    productPage.waitForProductPage(spreeData.product.name);
    productPage.takeScreenshot("SSP001_product_page");

    // ── Step 3: Select color ────────────────────────────────────────────────
    cy.logStep(3, `Select color: ${spreeData.product.color}`);
    productPage.selectColor(spreeData.product.color);

    // ── Step 4: Increase quantity ───────────────────────────────────────────
    cy.logStep(4, `Set quantity to ${spreeData.product.quantity}`);
    // quantity starts at 1, so increase (quantity - 1) times
    productPage.increaseQuantity(spreeData.product.quantity - 1);
    productPage.assertQuantity(spreeData.product.quantity);
    productPage.takeScreenshot("SSP001_configured");

    // ── Step 5: Add to cart ─────────────────────────────────────────────────
    cy.logStep(5, "Click Add to Cart");
    productPage.clickAddToCart();

    // ── Step 6: Verify cart sidebar ─────────────────────────────────────────
    cy.logStep(6, "Verify cart sidebar opens with correct item");
    productPage.waitForCartSidebar();
    productPage.assertCartContains(spreeData.product.name);
    productPage.assertCartItemColor(spreeData.product.color);
    productPage.takeScreenshot("SSP001_cart_sidebar");

    // ── Step 7: Click Checkout ──────────────────────────────────────────────
    cy.logStep(7, "Click Checkout from cart sidebar");
    productPage.clickCheckout();
    checkoutPage.waitForCheckoutPage();
    checkoutPage.takeScreenshot("SSP001_checkout_page");

    // ── Step 8: Place Order ─────────────────────────────────────────────────
    cy.logStep(8, "Click Place Order");
    checkoutPage.clickPlaceOrder();

    logger.success("SSP001 PASSED: Full shopping flow completed");
  });

});
