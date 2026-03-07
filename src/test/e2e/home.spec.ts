import { expect, test } from "@playwright/test";

test("football home renders the matchday command deck", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /football streaming pages with live scores/i }),
  ).toBeVisible();
  await expect(
    page.getByText("Sky Sports News | SSN Breaking Sports News"),
  ).toHaveCount(0);
});

test("mobile navigation stays reachable on the home page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page.getByRole("button", { name: /open navigation/i }).click();
  const mobileNav = page.locator("#mobile-site-nav");
  await expect(mobileNav.getByRole("link", { name: "Live", exact: true })).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Leagues", exact: true })).toBeVisible();
});
