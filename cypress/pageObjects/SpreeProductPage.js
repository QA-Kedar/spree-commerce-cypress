// ═══════════════════════════════════════════════════════════════════════════
//  cypress/pageObjects/SpreeProductPage.js
//  POM for Spree product detail page + cart sidebar
// ═══════════════════════════════════════════════════════════════════════════

import { BasePage } from "./BasePage";

export class SpreeProductPage extends BasePage {
  constructor() {
    super("SpreeProductPage");
  }

  get selectors() {
    return {
      // Home page product card link
      productCardLink: (href) => `a.group.block[href="${href}"]`,

      // Product detail page
      productTitle:      'h1.text-3xl.font-bold',
      colorButton:       (color) => `button[title="${color}"]`,
      increaseQtyBtn:    'button[aria-label="Increase quantity"]',
      quantityDisplay:   'span.px-4.font-medium.min-w-\\[3rem\\]',
      addToCartBtn:      'button:contains("Add to Cart")',

      // Cart sidebar
      cartSidebar:       '[data-slot="sheet-content"][data-side="right"]',
      cartTitle:         '[data-slot="sheet-title"]',
      cartItemName:      'a.font-medium.text-gray-900.hover\\:text-primary',
      cartItemColor:     'p.mt-1.text-sm.text-gray-500',
      checkoutBtn:       'a[href*="/checkout"]:contains("Checkout")',
    };
  }

  // ─── Home page ────────────────────────────────────────────────────────────
  visitHome() {
    this.logger.info("Visiting Spree home page");
    cy.visit("https://demo.spreecommerce.org/us/en");
    return this;
  }

  clickProductCard(href) {
    this.logger.info(`Clicking product card: ${href}`);
    cy.get(this.selectors.productCardLink(href))
      .first()
      .should("be.visible")
      .click();
    return this;
  }

  // ─── Product detail page ──────────────────────────────────────────────────
  waitForProductPage(productName) {
    cy.get(this.selectors.productTitle, { timeout: 15000 })
      .should("be.visible")
      .and("contain.text", productName);
    this.logger.success(`Product page loaded: ${productName}`);
    return this;
  }

  selectColor(color) {
    this.logger.info(`Selecting color: ${color}`);
    cy.get(this.selectors.colorButton(color))
      .should("be.visible")
      .click();
    return this;
  }

  increaseQuantity(times = 1) {
    for (let i = 0; i < times; i++) {
      cy.get(this.selectors.increaseQtyBtn).should("be.visible").click();
    }
    this.logger.info(`Increased quantity by ${times}`);
    return this;
  }

  assertQuantity(expected) {
    cy.get(this.selectors.quantityDisplay)
      .should("contain.text", String(expected));
    return this;
  }

  clickAddToCart() {
    this.logger.info("Clicking Add to Cart");
    cy.get(this.selectors.addToCartBtn).should("be.visible").click();
    return this;
  }

  // ─── Cart sidebar ─────────────────────────────────────────────────────────
  waitForCartSidebar() {
    cy.get(this.selectors.cartSidebar, { timeout: 10000 })
      .should("be.visible");
    this.logger.success("Cart sidebar opened");
    return this;
  }

  assertCartContains(productName) {
    cy.get(this.selectors.cartItemName)
      .should("be.visible")
      .and("contain.text", productName);
    return this;
  }

  assertCartItemColor(color) {
    cy.get(this.selectors.cartItemColor)
      .should("contain.text", `Color: ${color}`);
    return this;
  }

  clickCheckout() {
    this.logger.info("Clicking Checkout");
    cy.get(this.selectors.checkoutBtn).should("be.visible").click();
    return this;
  }
}
