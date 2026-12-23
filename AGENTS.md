# AGENTS.md

Contact reader: a static Vue 3 + Vuetify 4 single-page app that imports, edits and exports vCard (`.vcf`) contacts, all stored in the browser (IndexedDB). There is no backend and no accounts.

## Workflow

- `develope` is the default branch, and every push to it deploys to production (`.github/workflows/deploy.yml` rsyncs `dist/`). Work on a feature branch and open a PR.
- A change is done when `npm run lint` and `npm run build` both pass and the affected flow works in the browser (`npm run dev`). There is no test suite, so check in the browser: import `examples/Example_german.vcf`, then edit, save and export.

## Gotchas

- **Typography:** Vuetify 4 uses MD3 classes (`text-title-large`, `text-body-large`, `text-headline-medium`, ...). The Vuetify 2/3 classes (`text-h6`, `text-body-1`, `text-subtitle-2`) no longer exist and fail silently.
- **Styles:** components use plain CSS. Vite 8 only supports Sass 1.x, so adding `sass@2` breaks `npm install`.
- **Routing** is hash-based on purpose: the static host has no rewrite rules, and existing links use `/#/...`.
- **IndexedDB** (`ContactReader`, version 6, store `contacts`) holds users' only copy of their contacts. A schema change needs a version bump plus an `upgrade` path that keeps existing data (see the bottom of `src/views/Contacts.vue`).
- **Cloning:** Vue 3 reactive proxies cannot be structured-cloned. Plain-clone a contact (`JSON.parse(JSON.stringify(...))`) before writing it to IndexedDB, and never pass it to `structuredClone`.
- **Edit drafts:** `ContactEdit.vue` clones the contact when its dialog opens and emits a fresh clone on save. The section components (`contactEdit/*.vue`) mutate that draft's nested arrays directly, by design; the lint rule `vue/no-mutating-props` is set to `shallowOnly` to allow it.
- **vCard parsing:** the `vcf` parser only splits on CRLF, so imports normalize line endings first. Export joins cards with `vCard.EOL`.
- **Birthdays** are stored as `YYYY-MM-DD`; year `0001` means "year unknown". Vuetify's date picker can't show year 1, so `BdayInput.vue` maps it to a placeholder year (1904) and back.
- **Cropping (`Img.vue`):** cropperjs v2 lays out against on-screen sizes, so the cropper is created only after the dialog's open transition (`@after-enter`). `cropper.destroy()` also removes the source `<img>`, so a fresh one is made for each crop.
- **Legal texts** live in `src/views/legal.js`. The imprint and general privacy policy are copies from the portfolio CMS (Directus); edit them there and re-copy. `appPrivacy` is written for this app and makes factual claims (no uploads, cookies, tracking or third-party requests); change it alongside any code that sends or stores data differently.
- **Unused components:** `LocaleChanger.vue` and `QuickStart.vue` are not mounted anywhere. vue-i18n exists only for them; app text is otherwise hard-coded in English.
