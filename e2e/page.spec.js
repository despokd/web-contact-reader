import { expect, test } from "./app.js";

test("moves title and focus with the page", async ({ app, page }) => {
  await expect(page).toHaveURL(/#\/contacts$/);
  await page.getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page).toHaveTitle("Privacy · Contact Reader");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy");
  await expect(app.page.getByRole("main")).toBeFocused();
  await expect(page.getByRole("link", { name: "Privacy", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("skips to the content without leaving the page", async ({ app, page }) => {
  await page.goto("/#/imprint");
  await page.locator('a[href="#main"]').focus();
  await page.keyboard.press("Enter");
  await expect(app.page.getByRole("main")).toBeFocused();
  await expect(page).toHaveURL(/#\/imprint$/);
});

test("remembers the theme", async ({ app, page }) => {
  const root = app.page.locator("html");
  for (const theme of ["light", "dark"]) {
    await page.getByLabel("Theme").selectOption(theme);
    await page.reload();
    await expect(root).toHaveAttribute("data-theme", theme);
  }
});

test("fits a narrow window", async ({ app, page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const overflow = (locator) =>
    locator.evaluate((element) => element.scrollWidth - element.clientWidth);
  await app.importFile("examples/Example_german.vcf");
  await expect(app.rows).toHaveCount(1);
  expect(await overflow(page.locator("html"))).toBe(0);
  await app.rows.getByRole("button", { name: /^Edit/ }).click();
  await expect(app.editor).toBeVisible();
  expect(await overflow(app.editor)).toBe(0);
});

test("links to the code and keeps old links to the imprint", async ({ app, page }) => {
  const menu = app.page.getByRole("navigation", { name: "Main" });
  await expect(menu.getByRole("link", { name: /^GitHub/ })).toHaveAttribute(
    "href",
    "https://github.com/despokd/web-contact-reader",
  );
  await page.goto("/#/about");
  await expect(page).toHaveURL(/#\/imprint$/);
  await expect(menu.getByRole("link", { name: "Imprint" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("leads back from an unknown address", async ({ app, page }) => {
  await page.goto("/404.html");
  await expect(page).toHaveTitle("Page not found · Contact Reader");
  await expect(app.page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  await page.getByRole("link", { name: "Go to the contacts" }).click();
  await expect(page).toHaveURL(/\/#\/contacts$/);
});

test("shows the way back on the imprint and the privacy policy", async ({ app, page }) => {
  for (const name of ["Imprint", "Privacy"]) {
    await page.goto(`/#/${name.toLowerCase()}`);
    const path = app.page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(path.locator("[aria-current=page]")).toHaveText(name);
    await path.getByRole("link", { name: "Contacts" }).click();
    await expect(page).toHaveURL(/#\/contacts$/);
  }
});
