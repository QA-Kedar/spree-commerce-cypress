// ═══════════════════════════════════════════════════════════════════════════
//  cypress/pageObjects/SpreeCheckoutPage.js
//  POM for Spree checkout page
// ═══════════════════════════════════════════════════════════════════════════

import { BasePage } from "./BasePage";

export class SpreeCheckoutPage extends BasePage {
  constructor() {
    super("SpreeCheckoutPage");
  }

  get selectors() {
    return {
      placeOrderBtn: 'button.w-full:contains("Place Order")',
    };
  }

  waitForCheckoutPage() {
    cy.url({ timeout: 15000 }).should("include", "/checkout");
    this.logger.success("Checkout page loaded");
    return this;
  }

  clickPlaceOrder() {
    this.logger.info("Clicking Place Order");
    cy.get(this.selectors.placeOrderBtn, { timeout: 10000 })
      .should("be.visible")
      .click();
    return this;
  }
}
