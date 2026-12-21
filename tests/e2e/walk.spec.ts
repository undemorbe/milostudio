import { expect, test } from "@playwright/test";

/** Holds a key long enough for Milo to cover `meters` at walking speed (1.9 m/s). */
async function walk(page: import("@playwright/test").Page, key: string, meters: number) {
  await page.keyboard.down(key);
  await page.waitForTimeout((meters / 1.9) * 1000 + 150);
  await page.keyboard.up(key);
}

test("walk mode: Milo can reach the studio cat and open its card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /walk the block/i }).click();
  await expect(page.getByRole("button", { name: /back to the page/i })).toBeVisible();
  // Milo starts at x≈2.45, z≈1.75; the cat's spot is at x=6.0, z≈0.7.
  await page.waitForTimeout(1200);
  await walk(page, "d", 3.55);
  await walk(page, "w", 0.9);
  await expect(page.getByText(/someone in the studio window/i)).toBeVisible({ timeout: 4000 });
  await page.keyboard.press("e");
  const card = page.getByRole("dialog");
  await expect(card).toContainText("The studio cat");
  await expect(card).toContainText(/found 1 \/ 6/i);
  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /walk the block|keep walking/i })).toBeVisible();
});

test("doors lead to pages and coming back does not bounce", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /walk the block/i }).click();
  await page.waitForTimeout(1200);
  await expect(page.getByText(/go inside/i)).toBeVisible();
  await page.keyboard.press("e");
  await expect(page).toHaveURL(/\/active-jobs$/);
  await page.getByRole("link", { name: /back to the street/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/$/);
});
