import { test, expect } from "./helpers";

const money = (s: string) => Number(s.replace(/[^0-9.-]/g, ""));

test("Estimation: workspace lines and markup are editable and reset restores", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  const t = (id: string) => page.getByTestId(id);
  const bid = () => t("kpi-bid").innerText().then(money);
  const cost = () => t("kpi-cost").innerText().then(money);
  const proposal = () => t("proposal-preview").innerText();

  await expect(t("est-summary-materials-input")).toBeVisible();
  await expect(t("proposal-preview")).toHaveCount(0);
  await page.getByTestId("primary-action").click();
  await expect(t("proposal-preview")).toBeVisible();
  const vp = page.viewportSize()!;
  for (const id of ["est-summary-materials-inc", "est-summary-markup-inc"]) {
    const box = (await t(id).boundingBox())!;
    expect(box.y + box.height).toBeLessThan(vp.height);
  }
  await page.screenshot({ path: `/tmp/r3-est-${vp.width}-before.png` });

  const bid0 = await bid(), cost0 = await cost(), prop0 = await proposal();
  const chart0 = await t("est-chart").innerText();
  const mat0 = Number((await t("est-summary-materials-input").inputValue()).replace(/[$,]/g, ""));
  const usd = (n: number) => "$" + n.toLocaleString("en-US");
  const mk0 = (await t("kpi-markup").textContent())!;

  await t("est-summary-materials-inc").click();
  await expect(t("est-summary-materials-input")).toHaveValue(usd(mat0 + 1000));
  await expect.poll(cost).toBe(cost0 + 1000);
  expect(await bid()).toBeGreaterThan(bid0);
  expect(await t("est-chart").innerText()).not.toBe(chart0);
  expect(await proposal()).not.toBe(prop0);
  await page.screenshot({ path: `/tmp/r3-est-${vp.width}-after.png` });

  await t("est-summary-labor-input").fill("123000");
  await expect(t("est-line-labor")).toHaveValue("123000");
  await expect.poll(cost).not.toBe(cost0 + 1000);

  const bid1 = await bid();
  await t("est-summary-markup-inc").click();
  await expect(t("kpi-markup")).not.toHaveText(mk0);
  await expect.poll(bid).toBeGreaterThan(bid1);
  await t("est-summary-markup-dec").click();
  await expect.poll(bid).toBe(bid1);
  await t("est-summary-markup-inc").click();

  await t("reset-demo").click();
  await expect.poll(bid).toBe(bid0);
  expect(await cost()).toBe(cost0);
  await expect(t("proposal-preview")).toHaveCount(0);
  await t("primary-action").click();
  expect(await proposal()).toBe(prop0);
  await expect(t("est-summary-materials-input")).toHaveValue(usd(mat0));
  await expect(t("kpi-markup")).toHaveText(mk0);
});

test("Documents: notice window is editable and reset restores", async ({ page }) => {
  await page.goto("/ai-solutions/document-intelligence");
  const due = () => page.getByTestId("notice-deadline").innerText();
  const d0 = await due();
  await page.getByTestId("notice-days-inc").click();
  await expect(page.getByTestId("notice-days-input")).toHaveValue("6");
  expect(await due()).not.toBe(d0);
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("notice-days-input")).toHaveValue("5");
  expect(await due()).toBe(d0);
});
