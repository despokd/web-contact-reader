import { createI18n } from "vue-i18n";
import { messages } from "../lang";

const locale = navigator.language.split("-")[0];

export default createI18n({
  legacy: false,
  globalInjection: true,
  fallbackLocale: "en",
  locale,
  messages,
  fallbackWarn: false,
  missingWarn: false,
});
