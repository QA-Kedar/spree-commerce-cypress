# 🧪 Cypress Automation Framework — Portfolio Project

> **Industry-standard** end-to-end test automation framework built with Cypress 13, following enterprise-grade architecture patterns.

---

## 📐 Architecture Overview

```
cypress-automation/
├── cypress/
│   ├── e2e/
│   │   └── login/
│   │       ├── login.cy.js          # Full regression suite (60+ scenarios)
│   │       └── login.smoke.cy.js    # Quick smoke suite (3 critical paths)
│   │
│   ├── fixtures/
│   │   └── loginData.json           # Test data (data-driven testing)
│   │
│   ├── pageObjects/
│   │   ├── BasePage.js              # Abstract base (shared methods)
│   │   ├── LoginPage.js             # Login POM
│   │   └── SecurePage.js            # Post-login secure area POM
│   │
│   ├── reports/                     # Auto-generated HTML reports
│   ├── screenshots/                 # Auto-captured on failure + manual
│   ├── videos/                      # Full test run recordings
│   │
│   └── support/
│       ├── e2e.js                   # Global hooks & setup
│       ├── commands/
│       │   ├── index.js             # Core custom commands
│       │   ├── loginCommands.js     # Login-domain commands
│       │   ├── apiCommands.js       # API testing commands
│       │   └── uiHelpers.js         # UI interaction helpers
│       └── utilities/
│           └── logger.js            # Structured logging utility
│
├── cypress.config.js                # Main Cypress configuration
├── .env.staging                     # Environment variables
├── .eslintrc.json                   # Linting rules
└── package.json
```

---

## 🏗️ Design Patterns

| Pattern | Implementation |
|---|---|
| **Page Object Model (POM)** | `LoginPage`, `SecurePage` extend `BasePage` |
| **Data-Driven Testing** | `loginData.json` fixture powers parametric tests |
| **Custom Commands** | Domain commands (`loginViaUI`, `loginWithSession`) |
| **Session Caching** | `cy.loginWithSession()` for efficient test setup |
| **API Testing** | Direct API validation alongside UI tests |
| **Network Interception** | `cy.intercept()` for spy & stub patterns |
| **Structured Logging** | `CypressLogger` class with levels + colors |
| **Tag-Based Execution** | `@smoke`, `@regression`, `@login` via `@cypress/grep` |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Installation
```bash
npm install
```

### Running Tests

```bash
# Open Cypress GUI
npm run cy:open

# Run all tests headlessly
npm run cy:run

# Smoke tests only
npm run test:smoke

# Login tests only
npm run test:login

# Run with Chrome browser
npm run cy:run:chrome
```

### Generating Reports

```bash
# After a test run:
npm run report:full

# Opens: cypress/reports/html/report.html
```

---

## 🧪 Test Suite Breakdown

### Login Module — `login.cy.js`

| Suite | Tests | Tags |
|---|---|---|
| 1. Page Load & UI Validation | TC001–TC005 | `@smoke` |
| 2. Successful Login | TC010–TC012 | `@smoke` |
| 3. Failure Scenarios (data-driven) | TC020–TC023 | `@regression` |
| 4. Security Validation | TC030–TC034 | `@regression` |
| 5. Logout & Session Management | TC040–TC042 | `@regression` |
| 6. API Validation | TC050–TC052 | `@regression` |
| 7. Performance & Load | TC060–TC061 | `@regression` |

**Total: 25+ test cases** covering happy path, negative, security, API, and performance.

---

## 🛡️ Security Test Coverage

- SQL injection in username/password fields
- XSS payload handling
- Extremely long input strings
- Unauthenticated direct access to protected pages
- Password field masking verification
- Session invalidation after logout

---

## 📊 Reporting

The framework uses **Mochawesome** for rich HTML reports:

- **Embedded screenshots** in the report
- **Charts** showing pass/fail ratios
- **Test metadata** (environment, timestamps)
- **Video recordings** of each run
- **Automatic screenshot on failure**

---

## ⚙️ Configuration

### Environment Variables (`.env.staging`)
```
ENVIRONMENT=staging
BASE_URL=https://the-internet.herokuapp.com
API_BASE_URL=https://reqres.in/api
LOG_LEVEL=info
```

### Retries
```js
retries: { runMode: 2, openMode: 0 }
```
Tests auto-retry **2 times** in CI/CD before marking as failed.

---

## 🪵 Logging

The `CypressLogger` class provides structured, leveled logging:

```js
const logger = new CypressLogger("MyTest");

logger.info("Starting test");
logger.step(1, "Fill username field");
logger.success("Assertion passed");
logger.warn("Flaky element detected");
logger.error("Unexpected state");
```

All logs are:
- Printed to terminal with **color-coded levels**
- Emitted as `cy.log()` in the Cypress runner UI
- Timestamped with ISO format

---

## 🏷️ Tag-Based Execution

```bash
# Run only smoke tests
npx cypress run --env grepTags=@smoke

# Run only login tests
npx cypress run --env grepTags=@login

# Run regression (excludes smoke-only)
npx cypress run --env grepTags=@regression
```

---

## 🔌 Custom Commands Reference

| Command | Description |
|---|---|
| `cy.loginViaUI(user, pass)` | Full UI login flow |
| `cy.loginViaAPI(user, pass)` | API login for setup |
| `cy.loginWithSession(user, pass)` | Session-cached login |
| `cy.logout()` | Clear cookies & storage |
| `cy.assertLoggedIn()` | Verify authenticated state |
| `cy.assertLoginFailed(msg)` | Verify rejection message |
| `cy.apiGet(endpoint)` | REST GET request |
| `cy.apiPost(endpoint, body)` | REST POST request |
| `cy.interceptAndSpy(method, url, alias)` | Set up network spy |
| `cy.waitForApi(alias, status)` | Wait for intercepted call |
| `cy.captureScreenshot(label)` | Named screenshot |
| `cy.logStep(n, description)` | Numbered step logging |

---

## 📦 Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| Cypress | ^13.6 | Test runner |
| cypress-mochawesome-reporter | ^3.8 | HTML reports |
| @cypress/grep | ^4.0 | Tag filtering |
| cypress-real-events | ^1.13 | Real user events |
| @faker-js/faker | ^8.3 | Dynamic test data |
| eslint-plugin-cypress | ^2.15 | Linting |

---

## 🤝 Contributing

1. Follow the **Page Object Model** for all new pages
2. Tag every test with at minimum `@regression`
3. Add test data to fixture files, not hardcoded in specs
4. Use `CypressLogger` instead of `console.log`
5. Run `npm run lint` before pushing

---

*Built for portfolio demonstration — showcasing enterprise Cypress automation patterns.*
