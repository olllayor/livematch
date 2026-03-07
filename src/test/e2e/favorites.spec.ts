import { expect, test } from "@playwright/test";

test("competition favorites persist after reload on home", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
  });
  await page.reload();

  const addButton = page.getByRole("button", {
    name: /add .* to favorites/i,
  }).first();
  await expect(addButton).toBeVisible();

  const addLabel = await addButton.getAttribute("aria-label");
  const entityName = addLabel?.match(/^Add (.*) to favorites$/)?.[1];

  if (!entityName) {
    throw new Error("Expected a competition favorite button label");
  }

  await addButton.click();
  await expect(
    page.getByRole("button", { name: new RegExp(`Remove ${entityName} from favorites`, "i") }),
  ).toBeVisible();

  await page.reload();

  await expect(
    page.getByRole("button", { name: new RegExp(`Remove ${entityName} from favorites`, "i") }),
  ).toBeVisible();
});
