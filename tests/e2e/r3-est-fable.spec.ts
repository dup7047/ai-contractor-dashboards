import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";

const money = (s: string) => Number(s.replace(/[^0-9.-]/g, ""));

test("Estimation: proposal hidden until Generate; Reset hides again", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  const prev = page.getByTestId("proposal-preview");
  await expect(page.getByTestId("est-summary-materials-input")).toBeVisible();
  await expect(prev).toHaveCount(0);
  await page.getByTestId("primary-action").click();
  await expect(prev).toBeVisible();
  await page.getByTestId("reset-demo").click();
  await expect(prev).toHaveCount(0);
});

test("Estimation: steppers still move bid and total cost (above the fold)", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  const t = (id: string) => page.getByTestId(id);
  await expect(t("est-summary-markup-inc")).toBeVisible();
  const vp = page.viewportSize()!;
  const box = (await t("est-summary-markup-inc").boundingBox())!;
  expect(box.y + box.height).toBeLessThan(vp.height);
  const bid0 = money(await t("kpi-bid").innerText());
  await t("est-summary-markup-inc").click();
  await expect.poll(async () => money(await t("kpi-bid").innerText())).toBeGreaterThan(bid0);
  const cost0 = money(await t("kpi-cost").innerText());
  await t("est-summary-materials-inc").click();
  await expect.poll(async () => money(await t("kpi-cost").innerText())).toBe(cost0 + 1000);
});

test("Estimation: per-project type in proposal wording (AT-002 residential, AT-003 retail)", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  await expect(page.getByTestId("est-project-type")).toHaveValue("Commercial office renovation");
  for (const [id, type] of [["AT-002", "Residential renovation"], ["AT-003", "Showroom refresh"]] as const) {
    await selectProject(page, id);
    await expect(page.getByTestId("est-project-type")).toHaveValue(type);
    await page.getByTestId("primary-action").click();
    const txt = await page.getByTestId("proposal-preview").innerText();
    expect(txt).toContain(type);
    expect(txt).not.toContain("Commercial office renovation");
  }
});

test("Estimation: one profit % and Other (no Overhead); approval drops when figures change", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  const t = (id: string) => page.getByTestId(id);
  await expect(t("est-chart")).not.toContainText("Overhead");
  await expect(t("est-chart")).toContainText("Profit (% of cost)");
  await t("primary-action").click();
  await t("proposal-approve").click();
  await expect(t("proposal-status")).toContainText("Approved for AT-001");
  await t("est-summary-markup-inc").click();
  await expect(t("proposal-status")).not.toContainText("Approved");
  await expect(t("proposal-status")).toContainText("DRAFT");
});
