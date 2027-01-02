# AGENTS.md

Contact reader: a static Vue 3 single-page app that imports, edits and exports vCard (`.vcf`) contacts, all stored in the browser (IndexedDB). There is no backend and no accounts.

## Workflow

- `develope` is the default branch, and every push to it deploys to production (`.github/workflows/deploy.yml` rsyncs `dist/`). Work on a feature branch and open a PR.
- A change is done when `npm run lint` and `npm run test:e2e` pass. The Playwright tests in `e2e/` build the app first and use that build; `.github/workflows/ci.yml` runs both on every pull request. Cover new behaviour there, finding elements by role and name. `e2e/app.js` holds the shared steps and fails a test on page errors and on requests to other hosts.
- `@playwright/test` is pinned: raise it together with the container version in `ci.yml`.

## Gotchas

- **Look:** everything visible comes from the [KD design system](https://components.kdomaratius.de) (`@despokd/kd-design-system-vue`). Components here add layout only, in scoped CSS with KD's `--kd-space-*` tokens. When a look or a control is missing, extend KD. Keep both KD packages on the same version.
- **Theme:** `vite.config.js` inlines KD's `theme-init.js` into the head, so a stored theme applies before the first paint.
- **Styles:** components use plain CSS.
- **Routing** is hash-based on purpose: the static host has no rewrite rules, and existing links use `/#/...`. An in-page link such as `#main` would count as a route, so `App.vue` handles the skip link itself. The build also writes the page as `404.html`: when a server answers an unknown path with it, `src/router/index.js` moves the path into the hash, which ends at the page or at `NotFound.vue`.
- **IndexedDB** (`ContactReader`, version 6, store `contacts`) holds users' only copy of their contacts. A schema change needs a version bump plus an `upgrade` path that keeps existing data (see the bottom of `src/views/Contacts.vue`).
- **Cloning:** Vue 3 reactive proxies cannot be structured-cloned. Plain-clone a contact (`JSON.parse(JSON.stringify(...))`) before writing it to IndexedDB, and never pass it to `structuredClone`.
- **Edit drafts:** `ContactEdit.vue` clones the contact when its dialog opens and emits a fresh clone on save. The section components (`contactEdit/*.vue`) mutate that draft's nested arrays directly, by design; the lint rule `vue/no-mutating-props` is set to `shallowOnly` to allow it.
- **vCard parsing:** the `vcf` parser only splits on CRLF, so imports normalize line endings first. Export joins cards with `vCard.EOL`.
- **Birthdays** are stored as `YYYY-MM-DD`; year `0001` means "year unknown". KD's `DateField` writes a date without a year as `--MM-DD`; `Bday.vue` converts between the two.
- **Cropping (`Img.vue`):** cropperjs v2 lays out against on-screen sizes, so the cropper is created only once the dialog is open. `cropper.destroy()` also removes the source `<img>`, so a fresh one is made for each crop.
- **Legal texts:** the imprint and the general privacy policy come from Directus (singleton `global`, German and English) at build time, through `directus-texts.js`. The build stops when a text is missing. `appPrivacy` in `src/views/legal.js` is written for this app and makes factual claims (no uploads, cookies, tracking or third-party requests); change both languages alongside any code that sends or stores data differently.
- **Languages:** every text is in `src/lang/en.js` and `src/lang/de.js`, used through `$t`. `src/plugins/i18n.js` picks the browser's language on a first visit and stores a choice (`localStorage`, key `contact-reader-language`). KD's own texts, such as the name of a close button, are passed as props.
