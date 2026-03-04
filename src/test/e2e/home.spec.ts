import { expect, test } from "@playwright/test";

test("football home renders the matchday command deck", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /football streaming pages/i }),
  ).toBeVisible();
});
