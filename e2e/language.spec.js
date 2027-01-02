import { expect, test } from "./app.js";

const german = (page) => page.getByLabel("Language").selectOption("de");

test("switches the language and remembers it", async ({ app, page }) => {
  const root = app.page.locator("html");
  await expect(root).toHaveAttribute("lang", "en");
  await german(page);
  for (const visit of ["switched", "reloaded"]) {
    await expect(root, visit).toHaveAttribute("lang", "de");
    await expect(page).toHaveTitle("Kontakte · Contact Reader");
    await expect(page.getByText("Noch keine Kontakte")).toBeVisible();
    await page.reload();
  }
});

test("names the contact form in German", async ({ app, page }) => {
  await app.import([
    "Alex Example",
    "TEL;TYPE=work:+49 30 1234567",
    "TEL:2",
    "BDAY:--02-17",
  ]);
  await german(page);
  await page.getByRole("button", { name: "Alex Example bearbeiten" }).click();
  await expect(
    app.editor.getByRole("button", { name: "Telefonnummer 2 löschen" }),
  ).toBeVisible();
  await expect(app.section("Telefon").locator("summary").first()).toHaveText("Arbeit");
  await expect(app.section("Geburtstag")).toContainText("Jahr fehlt");

  const email = app.section("E-Mail");
  await email.getByRole("button", { name: "E-Mail hinzufügen" }).click();
  await page.keyboard.type("alex");
  await page.keyboard.press("Tab");
  await expect(email).toContainText("Gib eine Adresse wie name@example.com ein.");
  await app.editor.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Alex Example gespeichert")).toBeVisible();
});

test("shows the legal texts in both languages", async ({ app, page }) => {
  const main = app.page.getByRole("main");
  const heading = (name, level) =>
    main.getByRole("heading", { name, level, exact: true });
  await page.goto("/#/imprint");
  await expect(heading("Imprint", 1)).toBeVisible();
  await expect(heading("Contact", 2)).toBeVisible();
  await expect(main).toContainText("contact@kdomaratius.de");
  await german(page);
  await expect(heading("Impressum", 1)).toBeVisible();
  await expect(heading("Kontakt", 2)).toBeVisible();

  await page.getByRole("link", { name: "Datenschutz", exact: true }).click();
  await expect(heading("Ihre Kontakte bleiben auf Ihrem Gerät", 3)).toBeVisible();
  await expect(heading("2. Hosting", 3)).toBeVisible();
  await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test.describe("with a German browser", () => {
  test.use({ locale: "de-AT" });

  test("starts in German", async ({ app, page }) => {
    await expect(app.page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kontakte");
  });
});

test.describe("with a French browser", () => {
  test.use({ locale: "fr-FR" });

  test("starts in English", async ({ app, page }) => {
    await expect(app.page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contacts");
  });
});
