import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";

const DOC = "/ai-solutions/document-intelligence";

test("source picker file name follows the active project; download is .txt", async ({ page }) => {
  await page.goto(DOC);
  const list = page.getByRole("list", { name: "Documents" });
  await expect(list).toContainText("Construction_Agreement.pdf");
  await selectProject(page, "AT-002");
  await expect(list).toContainText("Brownstone_Renovation_Agreement.pdf");
  await expect(list).not.toContainText("Construction_Agreement.pdf");
  await expect(list.getByRole("button", { name: "Download Brownstone_Renovation_Agreement.txt" })).toBeVisible();
  await selectProject(page, "AT-003");
  await expect(list).toContainText(/Showroom_Refresh_Agreement\.pdf/i);
  const dl = page.waitForEvent("download");
  await list.getByRole("button", { name: /^Download/ }).click();
  expect((await dl).suggestedFilename()).toMatch(/\.txt$/);
});

test("viewer tabs change visible state; Q&A, analyze, notice, RFI controls respond", async ({ page }) => {
  await page.goto(DOC);
  for (const id of ["doc-analysis", "doc-review", "doc-qa", "doc-pane"]) {
    await page.getByTestId(`doc-tab-${id}`).click();
    await expect(page.getByTestId(`doc-tab-${id}`)).toHaveAttribute("aria-current", "true");
  }
  await page.getByRole("button", { name: "Analyze agreement" }).click();
  await page.getByTestId("qa-suggestion-1").click();
  await expect(page.getByTestId("qa-answer")).toBeVisible();
  await page.getByTestId("notice-draft-button").click();
  await expect(page.getByTestId("notice-draft")).toContainText("five (5) business days".replace("five (5)", "5"));
  await page.getByTestId("rfi-draft-button").click();
  await expect(page.getByTestId("rfi-draft")).toBeVisible();
  await page.getByTestId("finding-source-F-COMPLETION").first().click();
  await expect(page.getByTestId("clause-3-1").or(page.locator("mark.clause-mark")).first()).toBeVisible();
});

test("AT-002 notice draft uses 7 business days", async ({ page }) => {
  await page.goto(DOC);
  await selectProject(page, "AT-002");
  await page.getByTestId("notice-draft-button").click();
  await expect(page.getByTestId("notice-draft")).toContainText("7 business days");
});

test("upload .txt shows its own name and removal returns to sample", async ({ page }) => {
  await page.goto(DOC);
  await page.getByTestId("doc-upload").setInputFiles({ name: "mine.txt", mimeType: "text/plain", buffer: Buffer.from("1.1 The Contractor shall perform the Work.") });
  await expect(page.getByRole("list", { name: "Documents" })).toContainText("mine.txt");
  await page.getByRole("button", { name: "Remove mine.txt" }).click();
  await expect(page.getByRole("list", { name: "Documents" })).not.toContainText("mine.txt");
});
