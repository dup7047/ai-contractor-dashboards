import { test, expect } from "../e2e/helpers";
import { selectProject, waitHydrated } from "../e2e/selectProject";
import type { Page } from "@playwright/test";

async function say(page: Page, text: string) {
  await page.getByTestId("call-input").fill(text);
  await page.getByTestId("call-send").click();
}

test("01 EA project switch updates the assistant", async ({ page }) => {
  await page.goto("/ai-solutions/executive-assistant");
  await waitHydrated(page);
  await expect(page.getByTestId("briefing-project")).toContainText("AT-001");
  await selectProject(page, "AT-002");
  await expect(page.getByTestId("briefing-project")).toContainText("AT-002");
  await expect(page.getByTestId("kpi-calls")).toContainText("5");
});

test("02 estimation quantity is editable", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  await waitHydrated(page);
  const sqft = page.getByTestId("est-sqft");
  await expect(sqft).toBeEditable();
  const before = await page.getByTestId("kpi-bid").innerText();
  await sqft.fill("8000");
  await sqft.press("Tab");
  await expect(page.getByTestId("kpi-bid")).not.toHaveText(before);
});

test("03 Generate proposal drafts a proposal", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  await waitHydrated(page);
  await expect(page.getByTestId("proposal-empty")).toBeVisible();
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toBeVisible();
  await expect(page.getByTestId("proposal-empty")).toHaveCount(0);
});

test("04 Reset demo restores Business Development", async ({ page }) => {
  await page.goto("/ai-solutions/business-development");
  await waitHydrated(page);
  const seed = await page.getByTestId("bd-results-count").innerText();
  await page.getByTestId("bd-filter-type").selectOption({ index: 1 });
  await expect(page.getByTestId("bd-results-count")).not.toHaveText(seed);
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("bd-results-count")).toHaveText(seed);
});

test("05 landing bid line says percent markup", async ({ page }) => {
  await page.goto("/");
  const line = page.getByTestId("solution-kpi-estimation");
  await expect(line).toBeVisible();
  await expect(line).toContainText("% markup");
  await expect(line).not.toContainText("% margin");
});

test("06 AT-001 commencement is on or before the first progress date", async ({ page }) => {
  await page.goto("/ai-solutions/document-intelligence");
  await waitHydrated(page);
  const cal = page.getByTestId("obligation-commencement");
  await expect(cal).toBeVisible();
  const commenceText = await cal.innerText();
  await page.goto("/ai-solutions/project-management");
  await waitHydrated(page);
  const first = page.getByTestId("pm-task-dates").first();
  await expect(first).toBeVisible();
  const range = await first.innerText();
  const parse = (s: string) => {
    const m = s.match(/([A-Za-z]+ \d{1,2}, \d{4})/);
    if (!m) throw new Error(`no date in: ${s}`);
    return new Date(m[1]);
  };
  expect(parse(commenceText).getTime(), `commencement ${commenceText} vs first task ${range}`).toBeLessThanOrEqual(parse(range).getTime());
});

test("07 hub bid follows estimate edits", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  await waitHydrated(page);
  const sqft = page.getByTestId("est-sqft");
  await sqft.fill("8000");
  await sqft.press("Tab");
  const bid = await page.getByTestId("kpi-bid").innerText();
  const amount = bid.match(/\$[\d,]+/)?.[0];
  expect(amount).toBeTruthy();
  await page.goto("/ai-solutions");
  await waitHydrated(page);
  await expect(page.getByTestId("launch-metric-estimation")).toContainText(amount!);
});

test("08 contact card does not overflow at 390", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ai-solutions/executive-assistant");
  await waitHydrated(page);
  const card = page.getByTestId("lead-card");
  await card.scrollIntoViewIfNeeded();
  const overflow = await card.evaluate((el) => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().width > 390);
  expect(overflow, "lead-card overflow or wider than 390").toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= 390)).toBe(true);
});

test("09 PM inner nav has no no-op Overview tab", async ({ page }) => {
  await page.goto("/ai-solutions/project-management");
  await waitHydrated(page);
  await expect(page.getByTestId("pm-nav-overview")).toHaveCount(0);
});

test("10 typed mixed-case caller name is parsed", async ({ page }) => {
  await page.goto("/ai-solutions/executive-assistant");
  await waitHydrated(page);
  await page.getByTestId("primary-action").click();
  await say(page, "This is Maria Gomez, I own a bakery");
  await expect(page.getByTestId("lead-field-caller")).toContainText("Maria Gomez");
  await expect(page.getByTestId("lead-field-caller")).not.toContainText("Unknown");
});

test("PM delay increment updates the days input", async ({ page }) => {
  await page.goto("/ai-solutions/project-management");
  await waitHydrated(page);
  const input = page.getByTestId("pm-delay-input");
  await expect(input).toBeVisible();
  const before = await input.inputValue();
  await page.getByTestId("pm-delay-inc").click();
  await expect(input).not.toHaveValue(before);
});
