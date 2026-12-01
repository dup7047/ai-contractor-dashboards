import { test, expect } from "./helpers";

const TILES: [string, string, string, string][] = [
  ["bd", "Win more contracts", "7 qualified opportunities", "/ai-solutions/business-development"],
  ["estimation", "Protect profit margins", "$575,000 draft bid", "/ai-solutions/estimation"],
  ["pm", "Deliver projects on time", "8 active projects", "/ai-solutions/project-management"],
  ["documents", "Prevent costly mistakes", "3 risks identified", "/ai-solutions/document-intelligence"],
  ["assistant", "Reduce administrative work", "4 new customer leads", "/ai-solutions/executive-assistant"],
  ["roi", "Measure recovered time", "View AI impact & ROI", "/roi-calculator"],
];

test("showcase hero, tiles, story, website cards, solutions, ROI CTA", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByTestId("hero-command-center");
  await expect(hero).toContainText("Construction AI Command Center");
  await expect(hero).toContainText("ATLAS CONSTRUCTION / DEMO MODE");
  for (const [key, tagline, metric, route] of TILES) {
    const tile = page.getByTestId(`launch-tile-${key}`);
    await expect(tile).toContainText(tagline);
    await expect(page.getByTestId(`launch-metric-${key}`)).toContainText(metric);
    await expect(tile.getByRole("link", { name: /Launch application/ })).toHaveAttribute("href", new RegExp(route.replace(/\//g, "\\/") + "\\/?$"));
  }
  const stepper = page.getByTestId("story-stepper");
  for (const k of ["discover", "estimate", "contract", "track", "comms"]) {
    await expect(stepper.getByTestId(`story-step-${k}`)).toContainText("Not started");
  }
  const sites = ["portfolio", "commercial", "luxury", "ai", "portal"];
  for (let i = 0; i < 5; i++) {
    const card = page.getByTestId(`website-card-0${i + 1}`);
    await expect(card).toHaveAttribute("href", `https://dup7047.github.io/bmtech-contractor-demos/${sites[i]}/`);
    await expect(card).toHaveAttribute("target", "_blank");
    await expect(card).toHaveAttribute("rel", /noopener/);
    await expect(card).toHaveAttribute("rel", /noreferrer/);
    await expect(card).toHaveAccessibleName(/\(opens in new tab\)/);
    await expect(page.getByTestId(`ai-solution-card-0${i + 1}`)).toBeVisible();
  }
  await expect(page.getByTestId("roi-cta")).toHaveAttribute("href", /roi-calculator/);
  await page.getByTestId("roi-cta").click();
  await expect(page.getByTestId("module-title")).toContainText("Business ROI calculator");
});
