import { expect, test } from "@playwright/test";

const BD = "/ai-solutions/business-development";
const money = (t: string) => {
  const m = /\$([\d.]+)([MK])/.exec(t)!;
  return Number(m[1]) * (m[2] === "M" ? 1e6 : 1e3);
};

test("Intelligence worth figure equals qualified-only sum and tracks reject", async ({ page }) => {
  await page.goto(BD);
  const worth = page.getByTestId("bd-qualified-worth");
  await expect(worth).toBeVisible();
  const kpiQ = async () => Number((await page.getByTestId("kpi-qualified").innerText()).match(/\d+/)![0]);
  const q0 = await kpiQ();
  await expect(worth).toContainText(`${q0} qualified`);
  const w0 = money(await worth.innerText());
  const pipe = money(await page.getByTestId("kpi-pipeline").innerText());
  expect(w0).toBeLessThanOrEqual(pipe);
  if (q0 < Number((await page.getByTestId("bd-results-count").innerText()).match(/Showing (\d+)/)![1])) expect(w0).toBeLessThan(pipe);

  // reject the selected high-fit row
  await page.getByTestId("opp-reject").click();
  await expect(page.getByTestId("opp-decision-status")).toContainText("Rejected");
  await expect.poll(kpiQ).toBe(q0 - 1);
  await expect(page.getByTestId("kpi-qualified")).toContainText("excluding 1 rejected");
  await expect(worth).toContainText(`${q0 - 1} qualified`);
  expect(money(await worth.innerText())).toBeLessThan(w0);
});

test("AT-001 under-construction note on Midtown deal", async ({ page }) => {
  await page.goto(BD);
  // OPP-001 is the default selection (top-ranked); fall back to clicking it if not
  if (!(await page.getByTestId("opp-under-construction").count())) await page.getByTestId("opp-row-OPP-001").or(page.getByTestId("opp-card-OPP-001")).first().click();
  await expect(page.getByTestId("opp-under-construction")).toContainText("under construction");
});

test("decorative rail, bell and avatar are not interactive", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BD);
  const rail = page.getByTestId("bd-rail");
  await expect(rail).toHaveAttribute("aria-hidden", "true");
  expect(await rail.locator("button, a, [role=button], [tabindex]").count()).toBe(0);
  expect(await rail.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
  const bell = page.locator('[aria-hidden="true"]:has-text("3")').filter({ has: page.locator("svg") }).first();
  expect(await bell.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
  await expect(page.getByRole("button", { name: /^(AC|notifications?|profile)$/i })).toHaveCount(0);
});
