// ═══════════════════════════════════════════════════════════════════════════
//  cypress/support/commands/apiCommands.js
//  Reusable API interaction commands
// ═══════════════════════════════════════════════════════════════════════════

// ─── Generic GET ──────────────────────────────────────────────────────────
Cypress.Commands.add("apiGet", (endpoint, options = {}) => {
  const url = `${Cypress.env("apiBaseUrl")}${endpoint}`;
  cy.task("logInfo", { level: "INFO", message: `API GET → ${url}` });

  return cy.request({
    method: "GET",
    url,
    failOnStatusCode: false,
    ...options,
  });
});

// ─── Generic POST ─────────────────────────────────────────────────────────
Cypress.Commands.add("apiPost", (endpoint, body, options = {}) => {
  const url = `${Cypress.env("apiBaseUrl")}${endpoint}`;
  cy.task("logInfo", {
    level: "INFO",
    message: `API POST → ${url}`,
    data: body,
  });

  return cy.request({
    method: "POST",
    url,
    body,
    failOnStatusCode: false,
    ...options,
  });
});

// ─── Assert Response Schema ───────────────────────────────────────────────
Cypress.Commands.add("assertResponseSchema", (response, requiredKeys) => {
  requiredKeys.forEach((key) => {
    expect(response.body).to.have.property(key);
  });
  cy.task("logInfo", {
    level: "SUCCESS",
    message: "Response schema validation passed",
    data: { keys: requiredKeys },
  });
});

// ─── Assert Status Code ───────────────────────────────────────────────────
Cypress.Commands.add("assertStatus", (response, expectedStatus) => {
  expect(response.status).to.eq(expectedStatus);
  cy.task("logInfo", {
    level: "SUCCESS",
    message: `Status code verified: ${expectedStatus}`,
  });
});

// ─── Intercept and Spy ────────────────────────────────────────────────────
Cypress.Commands.add("interceptAndSpy", (method, url, alias) => {
  cy.intercept(method, url).as(alias);
  cy.task("logInfo", {
    level: "INFO",
    message: `Intercepting ${method} ${url} as @${alias}`,
  });
});

// ─── Wait for Intercept ───────────────────────────────────────────────────
Cypress.Commands.add("waitForApi", (alias, expectedStatus = 200) => {
  cy.wait(`@${alias}`).then((interception) => {
    const status = interception.response?.statusCode;
    cy.task("logInfo", {
      level: status === expectedStatus ? "SUCCESS" : "WARN",
      message: `API @${alias} responded with: ${status}`,
    });
    expect(status).to.eq(expectedStatus);
  });
});
