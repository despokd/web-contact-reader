const DIRECTUS_URL = "https://directus.kdomaratius.de";
const PREFIX = "virtual:directus/";
/** Texts that stand below a heading of their page. */
const nested = ["privacy_policy"];
const languages = { en: "en-GB", de: "de-DE" };

/**
 * Vite plugin: `import imprint from "virtual:directus/imprint"` gives a legal text of the
 * Directus singleton `global` as HTML per language, `{ en, de }`. It is fetched at build time,
 * so visitors never request Directus. A missing text stops the build: an empty legal page must
 * not go live.
 */
export default function directusTexts() {
  return {
    name: "directus-texts",
    resolveId: (id) => (id.startsWith(PREFIX) ? `\0${id}` : undefined),
    async load(id) {
      if (!id.startsWith(`\0${PREFIX}`)) return;
      const field = id.slice(PREFIX.length + 1);
      const url = `${DIRECTUS_URL}/items/global?fields=translations.languages_code,translations.${field}`;
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      const { data } = await response.json();

      const texts = Object.entries(languages).map(([language, code]) => {
        const html = data.translations.find((row) => row.languages_code === code)?.[
          field
        ];
        if (!html) throw new Error(`Directus has no "${field}" text for ${code}`);
        return [language, nested.includes(field) ? nest(html) : body(html)];
      });
      return `export default ${JSON.stringify(Object.fromEntries(texts))}`;
    },
  };
}

/** The pages have their own title. */
const body = (html) =>
  html.replace(/<h1\b[^>]*>.*?<\/h1>/gs, "").replace(/<p>\s*<\/p>/g, "");

/** Headings one level lower. */
const nest = (html) =>
  body(html).replace(/(<\/?h)([2-5])\b/g, (_, tag, level) => tag + (Number(level) + 1));
