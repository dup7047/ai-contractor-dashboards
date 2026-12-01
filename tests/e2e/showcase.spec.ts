import { test, expect } from "./helpers";

const TILES: [string, string, string, string, string][] = [
  ["bd", "Find new construction contracts", "4 qualified · 4 inbound for AT-001", "/ai-solutions/business-development", "Business Development"],
  ["estimation", "Build accurate bid prices", "$575,000 draft bid", "/ai-solutions/estimation", "Estimation & Procurement"],
  ["pm", "Monitor construction activities", "8 in portfolio", "/ai-solutions/project-management", "Project Management"],
  ["documents", "Protect your business", "3 open risks across 8 projects · 1 on AT-001", "/ai-solutions/document-intelligence", "Document & Risk"],
  ["assistant", "Automate communications", "4 new customer leads for AT-001", "/ai-solutions/executive-assistant", "Executive Assistant"],
  ["roi", "Measure your business performance", "View AI impact & ROI", "/roi-calculator", "Business Analytics (ROI)"],
];

const TAGLINES: Record<string, string> = {
  bd: "Win more contracts",
  estimation: "Protect profit margins",
  pm: "Deliver projects on time",
  documents: "Prevent costly mistakes",
  assistant: "Reduce administrative work",
  roi: "Measure recovered time",
};

const OUTCOMES = ["Win more contracts", "Protect profit margins", "Deliver projects on time", "Prevent costly mistakes", "Reduce administrative work"];
const SITES = ["portfolio", "commercial", "luxury", "ai", "portal"];

test("p10 landing: title, websites with thumbnails, AI solutions, ROI CTA", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("BMTech Client Showcase");
  await expect(page.getByText("Construction Industry Solutions")).toBeVisible();
  await expect(page.getByText("Website Showcase")).toBeVisible();
  await expect(page.getByText("Digital presence")).toBeVisible();
  await expect(page.getByText("Business automation")).toBeVisible();
  const names = ["Business Development", "Estimation & Procurement", "Project Management", "Document & Risk", "Executive Assistant"];
  for (let i = 0; i < 5; i++) {
    const card = page.getByTestId(`website-card-0${i + 1}`);
    await expect(card).toHaveAttribute("href", `https://dup7047.github.io/bmtech-contractor-demos/${SITES[i]}/`);
    await expect(card).toHaveAttribute("target", "_blank");
    await expect(card).toHaveAttribute("rel", /noopener/);
    await expect(card).toHaveAttribute("rel", /noreferrer/);
    await expect(card).toHaveAccessibleName(/\(opens in new tab\)/);
    const img = card.locator("img");
    await expect(img).toHaveAttribute("src", /\/images\/websites\/website-0\d-.*\.webp$/);
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
    await expect(page.getByTestId(`ai-solution-card-0${i + 1}`)).toContainText(names[i]);
    const sthumb = page.getByTestId(`solution-thumb-0${i + 1}`);
    await expect(sthumb).toHaveAttribute("src", /\/images\/solutions\/0\d-.*\.webp$/);
    await sthumb.scrollIntoViewIfNeeded();
    await expect.poll(() => sthumb.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
    await expect(page.getByTestId(`solution-outcome-0${i + 1}`)).toHaveText(OUTCOMES[i]);
  }
  await expect(page.getByTestId("roi-cta")).toContainText("Demonstrate the financial value of AI adoption");
  await expect(page.getByTestId("roi-cta")).toHaveAttribute("href", /roi-calculator/);
  await page.getByTestId("roi-cta").click();
  await expect(page.getByTestId("module-title")).toContainText("Business Analytics (ROI)");
});

test("landing top bar links and hero tag", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Feature status" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Status", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "AI Command Center" })).toHaveAttribute("href", /\/ai-solutions\/?$/);
  await expect(page.getByTestId("demo-banner")).toBeVisible();
  await expect(page.getByText("Atlas Construction / Demo mode · fictional data")).toHaveCount(0);
  await expect(page.getByTestId("roi-cta")).toContainText("Calculate ROI");
});

test("landing KPI lines match each module's live figures", async ({ page }) => {
  await page.goto("/");
  const kpi = async (k: string) => (await page.getByTestId(`solution-kpi-${k}`).innerText()).replace(/,/g, "");
  const num = (t: string) => t.match(/\d+/g) ?? [];
  const bd = await kpi("bd"), est = await kpi("estimation"), pm = await kpi("pm"), docs = await kpi("documents"), asst = await kpi("assistant");

  await page.goto("/ai-solutions/business-development");
  expect(bd).toContain("28");
  expect(bd).toContain("qualified");

  await page.goto("/ai-solutions/estimation");
  const bid = (await page.getByTestId("kpi-bid").innerText()).replace(/,/g, "").match(/\d+/)![0];
  const markup = (await page.getByTestId("kpi-markup").innerText()).match(/\d+/)![0];
  expect(est).toContain(bid);
  expect(est).toContain(`${markup}%`);

  await page.goto("/ai-solutions/project-management");
  expect(num(pm)[0]).toBe((await page.getByTestId("kpi-active-jobs").innerText()).match(/\d+/)![0]);
  expect(pm).toContain("8");
  // Document & Risk count is the seeded risk register size, shown as the PM risks KPI
  expect(num(docs)[0]).toBe((await page.getByTestId("kpi-risks").innerText()).match(/\d+/)![0]);
  expect(docs).toContain("3");

  await page.goto("/ai-solutions/executive-assistant");
  expect(num(asst)[0]).toBe((await page.getByTestId("kpi-leads").innerText()).match(/\d+/)![0]);
  expect(asst).toContain("4");
});

test("ai-solutions hub: hero, tiles, story stepper", async ({ page }) => {
  await page.goto("/ai-solutions");
  const hero = page.getByTestId("hero-command-center");
  await expect(hero).toContainText("Construction AI Command Center");
  await expect(hero).toContainText("ATLAS CONSTRUCTION / DEMO MODE");
  for (const [key, subtitle, metric, route] of TILES) {
    const tile = page.getByTestId(`launch-tile-${key}`);
    await expect(tile).toContainText(subtitle);
    // H: no second colored tagline line above the metric
    await expect(page.getByTestId(`launch-tagline-${key}`)).toHaveCount(0);
    await expect(tile).not.toContainText(TAGLINES[key]);
    await expect(page.getByTestId(`launch-metric-${key}`)).toContainText(metric);
    await expect(tile.getByRole("link", { name: /Launch application/ })).toHaveAttribute("href", new RegExp(route.replace(/\//g, "\\/") + "\\/?$"));
  }
  const stepper = page.getByTestId("story-stepper");
  for (const k of ["discover", "estimate", "contract", "track", "comms"]) {
    await expect(stepper.getByTestId(`story-step-${k}`)).toContainText("Not started");
  }
});

test("showcase: every launch tile navigates to its module", async ({ page }) => {
  for (const [key, , , route, title] of TILES) {
    await page.goto("/ai-solutions");
    await page.getByTestId(`launch-tile-${key}`).getByRole("link", { name: /Launch application/ }).click();
    await expect(page.getByTestId("module-title")).toContainText(title);
    expect(new URL(page.url()).pathname.replace(/\/$/, "")).toBe((process.env.PW_BASE_PATH ?? "") + route);
    await expect(page.getByTestId("demo-banner").first()).toBeVisible();
  }
});

test("showcase: website cards open exact external URLs without leaving the app", async ({ page, context }) => {
  await page.goto("/");
  const hrefs = await page.locator('[data-testid^="website-card-"]').evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual(SITES.map((s) => `https://dup7047.github.io/bmtech-contractor-demos/${s}/`));
  expect(context.pages()).toHaveLength(1);
  // each card names its site and is a distinct link
  const names = await page.locator('[data-testid^="website-card-"]').evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
  expect(new Set(names).size).toBe(5);
});

test("showcase: story stepper advances after actions in each module", async ({ page }) => {
  const stepStatus = async (k: string) => page.getByTestId(`story-step-${k}`);
  const back = async () => {
    await page.goto("/ai-solutions");
  };
  await back();
  await expect(page.getByTestId("story-panel")).toContainText("0/5");

  await page.goto("/ai-solutions/business-development");
  await page.getByTestId("opp-approve").click();
  await expect(page.getByTestId("opp-decision-status")).toContainText("Approved");
  await back();
  await expect(await stepStatus("discover")).toContainText("Done");
  await expect(await stepStatus("estimate")).toContainText("Not started");
  await expect(page.getByTestId("story-panel")).toContainText("1/5");
  await expect(page.getByTestId("launch-metric-bd")).toContainText("4 qualified · 4 inbound for AT-001");

  await page.goto("/ai-solutions/estimation");
  await page.getByTestId("primary-action").click();
  await back();
  await expect(await stepStatus("estimate")).toContainText("Done");
  await expect(page.getByTestId("story-panel")).toContainText("2/5");

  await page.goto("/ai-solutions/document-intelligence");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("finding-F-LD")).toBeVisible();
  await back();
  await expect(await stepStatus("contract")).toContainText("Done");
  await expect(page.getByTestId("story-panel")).toContainText("3/5");

  await page.goto("/ai-solutions/project-management");
  await page.getByTestId("primary-action").click();
  await back();
  await expect(await stepStatus("track")).toContainText("Done");
  await expect(page.getByTestId("story-panel")).toContainText("4/5");
  await expect(await stepStatus("comms")).toContainText("Not started");

  await page.goto("/ai-solutions/executive-assistant");
  await page.getByTestId("primary-action").click();
  for (let i = 0; i < 7; i++) await page.getByTestId("call-option-1").click();
  await back();
  await expect(await stepStatus("comms")).toContainText("Done");
  await expect(page.getByTestId("story-panel")).toContainText("5/5");
  // persisted across reload
  await page.reload();
  await expect(page.getByTestId("story-panel")).toContainText("5/5");
});
