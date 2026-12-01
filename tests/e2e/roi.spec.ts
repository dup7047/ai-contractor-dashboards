import type { Page } from "@playwright/test";
import { test, expect } from "./helpers";

const usd = (n: number) => (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("en-US");
const num = (n: number) => n.toLocaleString("en-US");

interface Inputs {
  staff: number;
  hours: number;
  rate: number;
  fee: number;
}

async function setInputs(page: Page, i: Partial<Inputs>) {
  for (const k of ["staff", "hours", "rate", "fee"] as const) {
    if (i[k] !== undefined) await page.getByTestId(`roi-${k}`).fill(String(i[k]));
  }
}

/** Independent re-statement of the formula: hours = staff x hours x 48; value = hours x rate; net = value - 12 x fee. */
async function expectOutputs(page: Page, i: Inputs) {
  const hoursYear = i.staff * i.hours * 48;
  const value = hoursYear * i.rate;
  const fee = 12 * i.fee;
  const net = value - fee;
  await expect(page.getByTestId("roi-hours-year")).toHaveText(num(hoursYear));
  await expect(page.getByTestId("roi-annual-value")).toHaveText(usd(value));
  await expect(page.getByTestId("roi-annual-fee")).toHaveText(usd(fee));
  await expect(page.getByTestId("roi-annual-net")).toContainText(usd(net));
  await expect(page.getByTestId("kpi-hours")).toContainText(num(hoursYear));
  await expect(page.getByTestId("kpi-value")).toContainText(usd(value));
  await expect(page.getByTestId("kpi-net")).toContainText(usd(net));
  if (net < 0) {
    await expect(page.getByTestId("roi-annual-net")).toContainText("Net negative");
    await expect(page.getByTestId("panel-findings")).toContainText("Net negative");
  } else {
    await expect(page.getByTestId("roi-annual-net")).not.toContainText("Net negative");
    await expect(page.getByTestId("panel-findings")).toContainText(`exceeds the annual fee by ${usd(net)}`);
  }
}

test("ROI: defaults", async ({ page }) => {
  await page.goto("/roi-calculator");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("roi-staff")).toHaveValue("10");
  await expect(page.getByTestId("roi-hours")).toHaveValue("5");
  await expect(page.getByTestId("roi-rate")).toHaveValue("45");
  await expect(page.getByTestId("roi-fee")).toHaveValue("1500");
  await expectOutputs(page, { staff: 10, hours: 5, rate: 45, fee: 1500 });
  await expect(page.getByTestId("roi-hours-year")).toHaveText("2,400");
  await expect(page.getByTestId("roi-annual-value")).toHaveText("$108,000");
  await expect(page.getByTestId("roi-annual-fee")).toHaveText("$18,000");
  await expect(page.getByTestId("roi-annual-net")).toContainText("$90,000");
});

test("ROI: each input changes the outputs exactly", async ({ page }) => {
  await page.goto("/roi-calculator");
  await page.getByTestId("primary-action").click();
  const cur: Inputs = { staff: 10, hours: 5, rate: 45, fee: 1500 };
  for (const [k, v] of [["staff", 25], ["hours", 8], ["rate", 80], ["fee", 4000]] as const) {
    await setInputs(page, { [k]: v });
    cur[k] = v;
    await expectOutputs(page, cur);
  }
  expect(cur).toEqual({ staff: 25, hours: 8, rate: 80, fee: 4000 });
  await expect(page.getByTestId("roi-annual-value")).toHaveText("$768,000");
  await expect(page.getByTestId("roi-annual-net")).toContainText("$720,000");
});

test("ROI: two more input sets, including a fractional one and a negative net", async ({ page }) => {
  await page.goto("/roi-calculator");
  await page.getByTestId("primary-action").click();
  const a: Inputs = { staff: 20, hours: 2, rate: 50, fee: 2000 };
  await setInputs(page, a);
  await expectOutputs(page, a);
  await expect(page.getByTestId("roi-annual-net")).toContainText("$72,000");

  const b: Inputs = { staff: 7, hours: 3.5, rate: 62, fee: 850 };
  await setInputs(page, b);
  await expectOutputs(page, b); // 1,176 h x $62 = $72,912; fee $10,200; net $62,712
  await expect(page.getByTestId("roi-annual-net")).toContainText("$62,712");

  const neg: Inputs = { staff: 3, hours: 1, rate: 30, fee: 900 };
  await setInputs(page, neg);
  await expectOutputs(page, neg); // $4,320 - $10,800 = -$6,480
  await expect(page.getByTestId("roi-annual-net")).toContainText("-$6,480");
  await expect(page.getByTestId("roi-annual-net")).toContainText("Net negative");

  // break-even edge: value == fee gives $0, not negative
  await setInputs(page, { staff: 1, hours: 1, rate: 50, fee: 200 }); // 48h x 50 = 2,400 = 12 x 200
  await expect(page.getByTestId("roi-annual-net")).toContainText("$0");
  await expect(page.getByTestId("roi-annual-net")).not.toContainText("Net negative");

  // zero inputs and a cleared field are treated as 0
  await setInputs(page, { staff: 0 });
  await expect(page.getByTestId("roi-annual-value")).toHaveText("$0");
  await expect(page.getByTestId("roi-annual-net")).toContainText("-$2,400");
});

test("ROI: sliders mirror the number fields and drive the outputs", async ({ page }) => {
  await page.goto("/roi-calculator");
  await page.getByTestId("primary-action").click();
  await page.getByTestId("roi-staff-slider").fill("40");
  await expect(page.getByTestId("roi-staff")).toHaveValue("40");
  await page.getByTestId("roi-hours-slider").fill("2");
  await expect(page.getByTestId("roi-hours")).toHaveValue("2");
  await page.getByTestId("roi-rate-slider").fill("100");
  await expect(page.getByTestId("roi-rate")).toHaveValue("100");
  await page.getByTestId("roi-fee-slider").fill("5000");
  await expect(page.getByTestId("roi-fee")).toHaveValue("5000");
  await expectOutputs(page, { staff: 40, hours: 2, rate: 100, fee: 5000 });
  await expect(page.getByTestId("roi-annual-net")).toContainText("$324,000");
  // number fields clamp to their range
  await page.getByTestId("roi-staff").fill("500");
  await expect(page.getByTestId("roi-staff")).toHaveValue("100");
});

test("ROI: disclaimer", async ({ page }) => {
  await page.goto("/roi-calculator");
  await page.getByTestId("primary-action").click();
  const d = page.getByTestId("roi-disclaimer");
  await expect(d).toBeVisible();
  await expect(d).toContainText(/excludes setup/i);
  await expect(d).toContainText(/not guaranteed/i);
  await expect(d).toContainText(/not reduced payroll/i);
  await setInputs(page, { fee: 99 });
  await expect(d).toBeVisible();
});
