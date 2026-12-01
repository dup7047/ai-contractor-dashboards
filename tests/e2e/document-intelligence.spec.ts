import { test, expect } from "./helpers";

const DOC = "/ai-solutions/document-intelligence";

test("Docs: analyze, source highlight, Q&A, notice, upload", async ({ page }) => {
  await page.goto(DOC);
  await expect(page.getByTestId("kpi-completion")).toContainText("180 days");
  await expect(page.getByTestId("kpi-damages")).toContainText("$2,500/day");
  await expect(page.getByTestId("legal-disclaimer")).toBeVisible();
  await expect(page.getByTestId("finding-F-LD")).toHaveCount(0);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("finding-F-LD")).toBeVisible();
  await expect(page.getByTestId("finding-F-COMPLETION")).toContainText("July 3, 2027");
  await page.getByTestId("finding-source-F-LD").click();
  await expect(page.getByTestId("clause-8-2")).toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("clause-8-2")).toBeFocused();
  await expect(page.getByTestId("risk-register")).toContainText("F-LD".length ? "$2,500" : "");
  await expect(page.getByTestId("missing-facts")).toContainText("Exhibit C");
  await expect(page.getByTestId("obligation-completion")).toContainText("Jul 3, 2027");
  await page.getByTestId("qa-suggestion-1").click();
  await expect(page.getByTestId("qa-answer")).toContainText("July 3, 2027");
  await expect(page.getByTestId("qa-citation")).toContainText("§8.1");
  await page.getByTestId("qa-suggestion-7").click();
  await expect(page.getByTestId("qa-answer")).toContainText("Not found in the agreement.");
  await page.getByTestId("notice-draft-button").click();
  await expect(page.getByTestId("notice-draft")).toContainText("§12.1");
  await page.getByTestId("notice-approve").click();
  await expect(page.getByTestId("notice-status")).toContainText("not sent");
  await page.getByTestId("doc-upload").setInputFiles({ name: "x.txt", mimeType: "text/plain", buffer: Buffer.from("SECTION 1 — TEST\n1.1 Liquidated damages of $900 per day may apply.") });
  await expect(page.getByTestId("kpi-damages")).toContainText("$900/day");
  await page.getByTestId("doc-upload").setInputFiles({ name: "x.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
  await expect(page.getByTestId("doc-upload-status")).toContainText("PDF parsing is a future feature");
});

