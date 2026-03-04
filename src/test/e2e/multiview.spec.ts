import { expect, test } from "@playwright/test";

test("live page multiview entry behaves correctly", async ({ page }) => {
  await page.goto("/football/live");

  const openMultiview = page.getByRole("button", { name: /open multiview/i });
  const hasToggle = (await openMultiview.count()) > 0;

  if (!hasToggle) {
    await expect(
      page.getByText(/multiview unlocks with 2\+ live matches/i),
    ).toBeVisible();
    return;
  }

  await openMultiview.click();
  await expect(page).toHaveURL(/mode=multiview/);
  await expect(page).toHaveURL(/matches=/);
  await expect(page).toHaveURL(/main=/);
  await expect(
    page.getByRole("button", { name: /exit multiview/i }),
  ).toBeVisible();
});
