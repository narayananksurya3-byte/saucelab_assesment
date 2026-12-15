# SauceDemo BDD Framework

## 1. Overview and architecture

BDD automation for https://www.saucedemo.com/ using Playwright (JavaScript, CommonJS) as the browser driver and `@cucumber/cucumber` as the runner. Three scenarios are included: a successful purchase flow and two invalid-login variants (invalid credentials and locked-out credentials).

```
 features/*.feature        business language (Gherkin), no technical detail
        |
        v
 steps/*.steps.js          declarative steps; NO selectors; assertions via waitUtils
        |
        v
 support/world.js          per-scenario World: page, context, state, lazy page factory
        |            \
        v             v
 pages/*.js          support/hooks.js --> driverFactory.js (browser per run, context per scenario)
 (all locators)             |--> screenshot.js / tracing on failure
        |                   |--> logger.js (winston: console + file)
        v                   '--> dbClient.js (lazy pool, closed in AfterAll)
 support/waitUtils.js       web-first assertions, waitForUrl, retry()
        ^
        |
 config/config.js  <-- .env / CLI env vars (validated at startup)
 testdata/*.json   <-- users and checkout data
```

## 2. Setup

```bash
npm install
npx playwright install          # downloads browser binaries
cp config/.env.example .env     # Windows: copy config\.env.example .env
```

Requires Node.js 20+ (Node 20 is the validated CI version). The repository includes `.nvmrc`.

## 3. How to run

```bash
npm test                         # all scenarios
npm run test:smoke               # @smoke
npm run test:e2e                 # @e2e
npm run test:negative            # @negative
npm run test:login               # one feature file
npm run db:check                 # MySQL health check; requires DB_ENABLED=true
npx cucumber-js features/purchase.feature
npx cucumber-js --tags "@smoke and not @negative"
```

Reports: `reports/cucumber-report.html` (HTML), `reports/cucumber-report.json`, `reports/logs/test-run.log`, `reports/screenshots/` (failures), `reports/traces/` (failures, if enabled).

## 3.1 Dependency and security checks

Run:

```bash
npm audit
npm audit fix
```

Do not use `npm audit fix --force` unless the suggested major upgrade has been compatibility-tested. CI should run `npm ci` and then a smoke test so the lockfile, Node version, and browser binaries are reproducible.

## 4. Changing browser / headless

Via `.env`:

```dotenv
BROWSER=firefox      # chromium | firefox | webkit
HEADLESS=false
SLOW_MO=250
```

Via CLI override (process env wins over `.env`, because dotenv does not overwrite existing variables):

```bash
BROWSER=webkit HEADLESS=false npm test                 # macOS / Linux / Git Bash
$env:BROWSER="webkit"; $env:HEADLESS="false"; npm test  # PowerShell
```

Invalid values (e.g. `BROWSER=safari`) fail at startup with a list of every configuration problem.

## 5. Assumptions

- SauceDemo is a public demo; the credentials in `testdata/users.json` are its published demo users.
- `BASE_URL` is an origin (no path).
- The DB layer is demonstrated by design and utility only; SauceDemo has no database we can query, so it is not executed against it.
- `DB_ENABLED=false` by default; the suite never connects to MySQL in that mode.
- One browser per run; one isolated context and page per scenario. Scenarios run serially by default.

## 6. Locator Strategy for Adding "Sauce Labs Backpack"

**Primary (implemented in `InventoryPage.addToCart`): product-card scoped locator**

```js
page.locator('.inventory_item')
    .filter({ has: page.getByText('Sauce Labs Backpack', { exact: true }) })
    .getByRole('button', { name: /add to cart/i });
```

1. Find the card (`.inventory_item`) that contains the exact product name.
2. Inside that card only, find the button by its accessible role and name.

Why it is primary:
- It is driven by what a user sees (the product name), so one method serves every product and the product name comes straight from the feature file.
- It survives product reordering, and it survives an id or `data-test` rename.
- The role-based button locator also verifies that the control is a real button with the expected accessible name.

Trade-offs:
- It depends on the visible name and button wording. A copy change ("Add to cart" to "Add to basket") or a name change breaks it. Localised UIs would need the text parameterised.
- It is slightly slower than a direct id lookup, though this is negligible here.

**Fallback (implemented as `InventoryPage.addToCartByTestId`; also documented): `data-test` id**

```js
page.getByTestId('add-to-cart-sauce-labs-backpack'); // testIdAttribute configured as "data-test"
```

Why it is a good fallback:
- `data-test` is a dedicated contract between developers and testers, so it is immune to styling and copy changes, and it is fast and unambiguous.

Trade-offs:
- It is a hard-coded id per product (or a slug derived from the name). The slug rule breaks for names like "Test.allTheThings() T-Shirt (Red)", whose id keeps punctuation.
- It couples the test to an id convention that someone may rename.
- It is not user-visible, so it does not prove the user sees the right button.

**Short relative XPath fallback (documented only, not implemented):**

```
//div[@class='inventory_item'][.//div[normalize-space()='Sauce Labs Backpack']]//button
```

Use it only when no role/text/test-id option exists. It is anchored on the item name and relative, never an absolute chain.

**Explicitly avoided:** `nth()` / index-based selection (breaks when order changes) and long absolute XPath chains such as `/html/body/div[1]/div/...` (breaks on any DOM change).

## 7. DB validation design (pseudocode only, not executed against SauceDemo)

**Flow after order completion:**

```
Given order placed in UI with testRunId = world.runId
When  the UI shows the confirmation page
Then  poll DB until the order for this run exists:

      rows = await retry(async () => {
               const r = await db.query(ORDER_SQL, [world.runId, user.username]);
               return r.length > 0 ? r : null;        // null => "not yet", keep polling
             }, { timeout: 10000, interval: 500,
                  description: `order for run ${world.runId}` });

      assert rows.length === 1                       // one order
      assert rows[0].status === 'CONFIRMED'
      assert rows.map(r => r.sku) includes 'sauce-labs-backpack'
      assert rows[0].total_amount === expectedTotal
```

**Parameterised SQL (placeholders only, never string concatenation):**

```sql
SELECT o.order_ref, o.status, o.total_amount, oi.sku, oi.quantity
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.test_run_id = ?
  AND o.customer_username = ?;
```

**Isolation:**
- Unique `TEST_RUN_ID` per run (`run_<timestamp>` by default, or set by CI as the build number) is written to the order (for example in a reference or notes field) and used in every query.
- Dedicated test user and test data, so parallel runs and real data never collide.

**Cleanup (After hook, in `finally`):**

```sql
DELETE oi FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.test_run_id = ?;
DELETE FROM orders WHERE test_run_id = ?;
```

Alternatives: run against a transaction that is rolled back, or restore a seeded snapshot before the run.

**Eventual consistency:** the UI can show success before the DB write or message queue finishes. `retry()` in `support/waitUtils.js` polls every 500 ms for up to 10 s and throws a descriptive timeout error (attempts, last DB error). Using it avoids a fixed sleep.

**Safety:** `dbClient.js` creates its pool lazily and `close()` is called in `AfterAll`'s `finally`. With `DB_ENABLED=false`, hooks never touch the DB and any `query` call fails with a clear message instead of crashing the suite. The `@db` example scenario in `purchase.feature` is commented out.

## 8. Engineering Notes

**a. Why this framework structure?**
Each layer has one reason to change. Features hold business intent, steps are thin glue, pages own all locators and UI mechanics, and support owns infrastructure (browser, logging, waits, DB). A UI change touches only `pages/`; a wording change touches only `features/`. The custom World gives each scenario its own page, state and lazily created page objects, which removes global state.

**b. How does the wait strategy prevent flakiness?**
No hard sleeps anywhere. Playwright actions auto-wait for actionability (attached, visible, enabled, stable). Assertions go through web-first `expect(...)` wrappers that retry until `DEFAULT_TIMEOUT`, and navigations use `waitForURL`. Non-UI conditions use `retry()` with an explicit timeout, interval and a descriptive error. Timeouts are centrally configured, and the Cucumber step timeout is set larger than the Playwright timeout so Playwright fails first with a useful message.

**c. How does the locator strategy improve stability?**
Locators are role/text/test-id based and scoped to the product card, so they do not depend on position, CSS layout or DOM depth. `getByRole` aligns with how users and assistive tech see the page. Locators exist in one place only (`pages/`), so a break is fixed once.

**d. How to scale to 50+ scenarios?**
- Tags: `@smoke`, `@regression`, `@e2e`, `@negative` for selective runs.
- Parallel: `cucumber-js --parallel 4`. Scenarios already run in isolated contexts; keep data per scenario unique using `runId`.
- Shared setup: move common login into Background or a reusable "logged in" step, or API-based login with `storageState`.
- World/page factory: already lazy, so adding pages is one getter.
- Test data builders: replace static JSON with builders (`buildCustomer({ postalCode })`) producing unique data.
- Sharding: split feature files across CI jobs (for example by file list or `--tags`), then merge JSON reports.

**e. How to execute in CI/CD (GitHub Actions outline)?**

```yaml
name: bdd
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run test:smoke
        env:
          BASE_URL: ${{ vars.BASE_URL }}
          BROWSER: chromium
          HEADLESS: "true"
          TEST_RUN_ID: ${{ github.run_id }}
          DB_ENABLED: "false"
          # DB_PASSWORD: ${{ secrets.DB_PASSWORD }}   # secrets only via GitHub Secrets
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: bdd-reports
          path: reports/
```

Artifacts: the HTML report, screenshots, traces and logs are uploaded even on failure. Secrets come from GitHub Secrets and variables, never from the repo.

**f. Two improvements with more time**
1. Run the same suite through a Playwright `storageState` login fixture and add parallel execution with per-worker test data, so 50+ scenarios finish quickly.
2. Wire the DB utility to a real test environment with a `@db` tagged scenario, plus a publishable merged HTML report with trend history in CI.

## 9. AI Usage Disclosure

- Tools used: GitHub Copilot / Copilot SDK
- Parts AI-assisted: Initial project scaffolding, page-object structure, Cucumber configuration, README drafting, and test-run reporting
- What I modified and why: Implemented card-scoped, role/text-based locators for product-cart actions so tests survive reordering and CSS changes; used Playwright web-first assertions and Cucumber hooks for stable waits and failure artifacts
- How I verified the result:
  - Installed project dependencies with `npm install`
  - Installed Chromium with `npx playwright install chromium`
  - Ran `npm run test:smoke`
  - Verified 3 scenarios and 30 steps passed against the live SauceDemo website