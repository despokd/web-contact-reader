import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { test as base, expect } from "@playwright/test";

/** What a visitor does in the app, by the names a visitor sees. */
class App {
  constructor(page) {
    this.page = page;
    this.rows = page.getByRole("main").getByRole("listitem");
    this.editor = page.locator("dialog:has(form)");
  }

  async import(...cards) {
    await this.importText(cards.map(card).join(""));
    await expect(this.rows.first()).toBeVisible();
  }

  async importText(text) {
    await this.importFile({
      name: "contacts.vcf",
      mimeType: "text/vcard",
      buffer: Buffer.from(text),
    });
  }

  importFile(file) {
    return this.page.locator('input[accept*=".vcf"]').setInputFiles(file);
  }

  async menu(action) {
    await this.page.getByLabel("Manage contacts").first().click();
    await this.page.getByRole("button", { name: action, exact: true }).click();
  }

  /** The exported file as text, with folded lines joined. */
  async export() {
    const download = this.page.waitForEvent("download");
    await this.menu("Export all");
    const text = await readFile(await (await download).path(), "utf8");
    return text.replace(/\r\n[ \t]/g, "");
  }

  async edit(name) {
    await this.page.getByRole("button", { name: `Edit ${name}` }).click();
    await expect(this.editor).toBeVisible();
  }

  async save() {
    await this.editor.getByRole("button", { name: "Save", exact: true }).click();
    await expect(this.editor).toBeHidden();
  }

  /** One part of the contact form, such as "Phone". */
  section(name) {
    return this.editor.getByRole("group", { name, exact: true }).first();
  }
}

/** A vCard from a name such as "Alex Example" and further lines. */
function card([name, ...lines]) {
  const [forename, surname] = name.split(" ");
  return [
    "BEGIN:VCARD",
    "VERSION:4.0",
    `N:${surname};${forename};;;`,
    `FN:${name}`,
    ...lines,
    "END:VCARD",
    "",
  ].join("\r\n");
}

/** Opens the app. Any error or request to another host fails the test. */
export const test = base.extend({
  app: async ({ page, baseURL }, use) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("request", (request) => {
      const url = request.url();
      if (!url.startsWith(baseURL) && !/^(blob|data):/.test(url)) problems.push(url);
    });
    await page.goto("/");
    await use(new App(page));
    expect(problems).toEqual([]);
  },
});

export { expect };
