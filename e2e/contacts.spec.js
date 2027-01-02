import { expect, test } from "./app.js";

const alex = [
  "Alex Example",
  "ORG:Example Ltd",
  "TITLE:Designer",
  "TEL;TYPE=cell:+49 30 1234567",
  "EMAIL;TYPE=home:alex@example.org",
];
const kim = ["Kim Sample", "TEL;TYPE=x-pager:+49 40 11"];

test("imports the example file with every field", async ({ app }) => {
  const name = "Präfix Vorname Mittlere Namen Nachname, Suffix";
  await app.importFile("examples/Example_german.vcf");
  await expect(app.rows).toHaveCount(1);
  await expect(app.rows).toContainText("Firma, Beruf");

  await app.edit(name);
  const values = (section) =>
    app
      .section(section)
      .getByRole("textbox")
      .evaluateAll((fields) => fields.map((f) => f.value));
  await app.section("Name").getByRole("button", { name: "Detailed name" }).click();
  expect(await values("Name")).toEqual([
    "Präfix",
    "Vorname",
    "Mittlere Namen",
    "Nachname",
    "Suffix",
  ]);
  expect(await values("Phone")).toEqual(["1", "3", "4", "5", "2"]);
  expect(await values("E-mail")).toEqual(["Arbeit", "Andere", "Zuhause"]);
  expect(await values("Organization")).toEqual(["Firma", "Beruf"]);
  expect((await values("Address")).slice(0, 5)).toEqual([
    "Straße",
    "Ort",
    "Bundesland",
    "PLZ",
    "Land",
  ]);
  expect(await values("Website")).toEqual(["Website"]);
  expect(await values("Notes")).toEqual(["Memo"]);
  await expect(app.section("Birthday")).toContainText("Year missing");
});

test("says when a file cannot be read", async ({ app, page }) => {
  await app.importText("This is not a contact");
  await expect(page.getByText("Could not read .vcf-file")).toBeVisible();
  await expect(page.getByText("No contacts yet")).toBeVisible();
});

test("keeps an edited contact after a reload", async ({ app, page }) => {
  await app.import(alex, kim);
  await app.edit("Alex Example");
  await app.section("Name").getByLabel("Forename").fill("Robin");
  await app.section("Phone").getByRole("button", { name: "Add phone number" }).click();
  await expect(
    app.section("Phone").getByLabel("Phone number", { exact: true }).last(),
  ).toBeFocused();
  await page.keyboard.type("+49 30 99");
  await app.save();

  await expect(page.getByText("Robin Example saved")).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit Robin Example" })).toBeFocused();
  await page.reload();
  await expect(app.rows).toHaveCount(2);
  await expect(app.rows.first()).toContainText("Robin Example");
  await expect(app.rows.first().getByRole("link", { name: "+49 30 99" })).toBeVisible();
});

test("exports what was imported and edited", async ({ app }) => {
  await app.import(alex, kim);
  await app.edit("Alex Example");
  const attributes = app.section("Phone").locator("summary");
  await attributes.click();
  await app.section("Phone").getByRole("checkbox", { name: "Work" }).check();
  await attributes.click();
  await app.save();

  const file = await app.export();
  for (const line of [
    "N:Example;Alex;;;",
    "FN:Alex Example",
    "ORG:Example Ltd",
    "TITLE:Designer",
    "TEL;TYPE=cell,work:+49 30 1234567",
    "EMAIL;TYPE=home:alex@example.org",
    // a type the app does not offer stays
    "TEL;TYPE=x-pager:+49 40 11",
  ])
    expect(file.split("\r\n")).toContain(line);

  await app.importText(file);
  await expect(app.rows).toHaveCount(4);
});

test("creates a contact, also with sections left empty", async ({ app, page }) => {
  await page.getByRole("button", { name: "Create a new contact" }).click();
  await app.section("Name").getByLabel("Surname").fill("Solo");
  for (const noun of ["organization", "address", "note"])
    await app.editor.getByRole("button", { name: `Add ${noun}`, exact: true }).click();
  await app.section("Address").getByLabel("City").fill("Berlin");
  await app.save();

  await expect(app.rows).toHaveCount(1);
  const file = await app.export();
  expect(file).toContain("ADR;TYPE=home:;;;Berlin;;;\r\n");
  expect(file).not.toContain("undefined");
});

test("keeps birthdays with and without a year", async ({ app, page }) => {
  await page.clock.setFixedTime("2027-01-02T12:00:00");
  await app.import(["Alex Example", "BDAY:19900217"], ["Kim Sample", "BDAY:--02-17"]);

  await app.edit("Alex Example");
  const birthday = app.section("Birthday");
  await expect(birthday).toContainText("36 years");
  await birthday.getByLabel("Year").fill("1991");
  await expect(birthday).toContainText("35 years");
  await app.save();

  const file = await app.export();
  expect(file).toContain("BDAY:19910217\r\n");
  expect(file).toContain("BDAY:--0217\r\n");
});

test("does not save a birthday that does not exist", async ({ app }) => {
  await app.import(alex);
  await app.edit("Alex Example");
  const birthday = app.section("Birthday");
  await birthday.getByRole("button", { name: "Add birthday" }).click();
  await birthday.getByLabel("Day", { exact: true }).fill("31");
  await birthday.getByLabel("Month").fill("2");
  await app.editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(app.editor).toBeVisible();
});

test("explains an unusual e-mail address and still saves it", async ({ app, page }) => {
  await app.import(alex);
  await app.edit("Alex Example");
  const field = app.section("E-mail").getByRole("textbox");
  await field.fill("alex");
  await expect(app.editor).not.toContainText("Enter an address such as");
  await page.keyboard.press("Tab");
  await expect(app.editor).toContainText("Enter an address such as name@example.com.");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await app.save();
  await expect(app.rows.getByRole("link", { name: "alex", exact: true })).toBeVisible();
});

test("asks before unsaved changes are lost", async ({ app, page }) => {
  await app.import(alex);
  await app.edit("Alex Example");
  await page.keyboard.press("Escape");
  await expect(app.editor).toBeHidden();

  await app.edit("Alex Example");
  const forename = app.section("Name").getByLabel("Forename");
  await forename.fill("Robin");
  const question = page.getByRole("dialog", { name: "Discard changes?" });
  for (const leave of [
    () => app.editor.getByRole("button", { name: "Cancel" }).click(),
    () => page.keyboard.press("Escape"),
    () => page.keyboard.press("Escape"),
  ]) {
    await leave();
    await question.getByRole("button", { name: "Keep editing" }).click();
    await expect(question).toBeHidden();
    await expect(forename).toHaveValue("Robin");
  }

  await app.editor.getByRole("button", { name: "Cancel" }).click();
  await question.getByRole("button", { name: "Discard changes" }).click();
  await expect(app.editor).toBeHidden();
  await app.edit("Alex Example");
  await expect(forename).toHaveValue("Alex");
});

test("deletes contacts only after a question", async ({ app, page }) => {
  await app.import(alex, kim);
  const remove = page.getByRole("button", { name: "Delete Alex Example" });
  const question = page.getByRole("dialog", { name: "Delete contact?" });
  await remove.click();
  await question.getByRole("button", { name: "Cancel" }).click();
  await expect(app.rows).toHaveCount(2);

  await remove.click();
  await question.getByRole("button", { name: "Delete contact" }).click();
  await expect(app.rows).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Contacts", level: 1 })).toBeFocused();

  await app.menu("Delete all");
  await page.getByRole("button", { name: "Delete all contacts" }).click();
  await expect(page.getByText("No contacts yet")).toBeVisible();
  await page.reload();
  await expect(page.getByText("No contacts yet")).toBeVisible();
});

test("crops an image, exports it and deletes it", async ({ app, page }) => {
  await app.import(alex);
  await app.edit("Alex Example");
  await page
    .locator('input[accept="image/*"]')
    .setInputFiles("public/img/icons/favicon-194x194.png");
  const cropper = page.getByRole("dialog", { name: "Crop image" });
  await expect(cropper.locator("cropper-selection")).toBeVisible();
  await cropper.getByRole("button", { name: "Save image" }).click();
  await expect(cropper).toBeHidden();
  await app.save();
  expect(await app.export()).toMatch(/PHOTO:data:image\/jpeg;base64,\/9j\//);

  await app.edit("Alex Example");
  await app.editor.getByRole("button", { name: "Delete image" }).click();
  await app.save();
  expect(await app.export()).not.toContain("PHOTO");
});
