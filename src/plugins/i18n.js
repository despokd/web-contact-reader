import { watch } from "vue";
import { createI18n } from "vue-i18n";
import { messages } from "../lang";

const storageKey = "contact-reader-language";

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  fallbackLocale: "en",
  locale: preferredLanguage(),
  messages,
});

const { locale } = i18n.global;
watch(locale, (language) => (document.documentElement.lang = language), {
  immediate: true,
});

/** Switches the language and remembers it for the next visit. */
export function chooseLanguage(language) {
  locale.value = language;
  try {
    localStorage.setItem(storageKey, language);
  } catch {
    // blocked storage: the choice lasts until the page is closed
  }
}

/** The stored choice, otherwise the browser's first language the app has. */
function preferredLanguage() {
  const wanted = [
    stored(),
    ...navigator.languages.map((tag) => tag.slice(0, 2).toLowerCase()),
  ];
  return wanted.find((language) => language in messages) ?? "en";
}

function stored() {
  try {
    return localStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

export default i18n;
