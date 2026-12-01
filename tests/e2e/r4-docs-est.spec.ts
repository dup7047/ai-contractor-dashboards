import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";

const DOCS = "/ai-solutions/document-intelligence";
const CLAUSE = { "AT-001": 5, "AT-002": 7, "AT-003": 3 } as const;

test.describe("R4 docs + estimation", () => {
  test("Draft RFI enabled and cites missing facts on every project", async ({ page }) => {
    await page.goto(DOCS);
    for (const id of ["AT-001", "AT-002", "AT-003"] as const) {
      await selectProject(page, id);
      const btn = page.getByTestId("rfi-draft-button");
      await expect(btn).toBeEnabled();
      const fact = (await page.getByTestId("insights-missing").locator("li").first().innerText()).trim();
      await btn.click();
      await expect(page.getByTestId("rfi-draft")).toContainText(fact);
    }
  });

  test("risk scores differ across projects", async ({ page }) => {
    await page.goto(DOCS);
    const scores: string[] = [];
    for (const id of ["AT-001", "AT-002", "AT-003"] as const) {
      await selectProject(page, id);
      const label = await page.getByRole("img", { name: /Overall risk \d+ out of 100/ }).getAttribute("aria-label");
      scores.push(label!.match(/risk (\d+)/)![1]);
    }
    expect(new Set(scores).size).toBe(3);
  });

  test("notice days follow the clause; edits live-update; reset restores", async ({ page }) => {
    await page.goto(DOCS);
    for (const id of ["AT-003", "AT-002"] as const) {
      await selectProject(page, id);
      await expect(page.getByTestId("notice-days-input")).toHaveValue(String(CLAUSE[id]));
      await page.getByTestId("notice-draft-button").click();
      await expect(page.getByTestId("notice-draft")).toContainText(`within ${CLAUSE[id]} business days`);
    }
    await selectProject(page, "AT-001");
    await expect(page.getByTestId("notice-days-input")).toHaveValue("5");
    const due = await page.getByTestId("notice-deadline").innerText();
    await page.getByTestId("notice-days-inc").click();
    await expect(page.getByTestId("notice-days-input")).toHaveValue("6");
    await expect(page.getByTestId("notice-deadline")).not.toHaveText(due);
    await page.getByTestId("notice-draft-button").click();
    await expect(page.getByTestId("notice-draft")).toContainText("within 5 business days");
    await expect(page.getByTestId("notice-draft")).toContainText("Contract: 5 business days · What-if: 6 business days");
    await expect(page.getByTestId("notice-draft")).not.toContainText("within 6 business days");
    await selectProject(page, "AT-003");
    await expect(page.getByTestId("notice-days-input")).toHaveValue("3");
    await selectProject(page, "AT-001");
    await expect(page.getByTestId("notice-days-input")).toHaveValue("5");
    await page.getByTestId("notice-days-inc").click();
    await page.getByTestId("reset-demo").click();
    await expect(page.getByTestId("notice-days-input")).toHaveValue("5");
  });

  test("contract sum is labeled as the signed figure", async ({ page }) => {
    await page.goto(DOCS);
    await expect(page.getByTestId("signed-contract-sum")).toContainText(/signed contract sum:\s*\$575,000/i);
    await selectProject(page, "AT-003");
    await expect(page.getByTestId("signed-contract-sum")).toContainText("$345,000");
  });

  test("ROI calculate button is in the first viewport", async ({ page }) => {
    await page.goto("/roi-calculator");
    const box = await page.getByTestId("primary-action").boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    await page.getByTestId("primary-action").click();
    await expect(page.getByTestId("roi-results")).toBeVisible();
  });

  test("selector chevron visible, label not overflowing; showroom type; quote tier", async ({ page }) => {
    await page.goto("/ai-solutions/estimation");
    await selectProject(page, "AT-003");
    const trig = page.getByTestId("project-selector");
    const chev = trig.locator(".ps-chevron");
    await expect(chev).toBeVisible();
    const [tb, cb] = [await trig.boundingBox(), await chev.boundingBox()];
    expect(cb!.x + cb!.width).toBeLessThanOrEqual(tb!.x + tb!.width);
    const name = trig.locator(".ps-name");
    const fits = await name.evaluate((el) => el.getBoundingClientRect().right <= el.parentElement!.getBoundingClientRect().right + 1);
    expect(fits).toBe(true);
    await expect(page.getByTestId("est-project-type")).toHaveValue("Showroom refresh");
    await selectProject(page, "AT-002");
    await expect(page.getByRole("region", { name: "Supplier quote comparison" }).locator("h2")).toContainText(/premium/i);
  });
});

test.describe("R4 design G/A/D", () => {
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    test(`estimation money inputs show $ and step at ${vp.width}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto("/ai-solutions/estimation");
      const mat = page.getByTestId("est-summary-materials-input");
      await expect(mat).toHaveValue(/^\$[\d,]+$/);
      await expect(mat).toHaveAttribute("title", "Step $1,000");
      const before = Number((await mat.inputValue()).replace(/[$,]/g, ""));
      await page.getByTestId("est-summary-materials-inc").click();
      await expect(mat).toHaveValue("$" + (before + 1000).toLocaleString("en-US"));
      await mat.fill("$210,000");
      await expect(mat).toHaveValue("$210,000");
    });
  }

  test("docs flag count is labeled; no 'deterministic'; few repeated chips", async ({ page }) => {
    await page.goto(DOCS);
    await expect(page.getByText(/\d+ contract clause flags/)).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/deterministic/i);
    expect(await page.getByTestId("simulated-badge").count()).toBeLessThanOrEqual(1);
    await page.goto("/ai-solutions/estimation");
    await expect(page.locator("body")).not.toContainText(/deterministic/i);
    expect(await page.getByTestId("simulated-badge").count()).toBeLessThanOrEqual(1);
    await page.goto("/roi-calculator");
    await expect(page.locator("body")).not.toContainText(/deterministic/i);
  });
});
