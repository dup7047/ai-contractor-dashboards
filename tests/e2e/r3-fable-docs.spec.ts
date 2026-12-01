import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";

const DOC = "/ai-solutions/document-intelligence";

test("Q&A answers contract sum and termination with citations", async ({ page }) => {
  await page.goto(DOC);
  for (const [q, cite, text] of [
    ["What is the contract sum?", "§4.1", "$575,000"],
    ["Can we terminate?", "§11.1", "terminate"],
  ]) {
    await page.getByTestId("qa-input").fill(q);
    await page.getByTestId("qa-submit").click();
    await expect(page.getByTestId("qa-answer")).toContainText(text);
    await expect(page.getByTestId("qa-answer")).not.toContainText("Not found");
    await expect(page.getByTestId("qa-citation").first()).toContainText(cite);
  }
});

test("AT-001 timeline: commencement Nov 2, 2026 and completion May 1, 2027", async ({ page }) => {
  await page.goto(DOC);
  await expect(page.getByTestId("clause-3-1")).toContainText("November 2, 2026");
  await expect(page.getByTestId("finding-F-COMPLETION")).toContainText("May 1, 2027");
});

test("AT-002: notice uses 7 days and brownstone file name is visible", async ({ page }) => {
  await page.goto(DOC);
  await selectProject(page, "AT-002");
  await expect(page.getByTestId("finding-F-CHANGE")).toContainText("7 business days");
  await expect(page.getByText(/Brownstone_Renovation_Agreement\.pdf/i).first()).toBeVisible();
  await expect(page.getByText("Establish change-order notice reminders (7 business days)").first()).toBeVisible();
  await expect(page.getByText("(5 business days)")).toHaveCount(0);
});
