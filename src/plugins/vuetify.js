import "@mdi/font/css/materialdesignicons.css";
import "vuetify/styles";
import { createVuetify } from "vuetify";
import { en, fr } from "vuetify/locale";

const colors = {
  primary: "#1689E7",
  accent: "#4CBB99",
  secondary: "#7BC6FF",
  success: "#4CAF50",
  info: "#2196F3",
  warning: "#FB8C00",
  error: "#FF5252",
};

export default createVuetify({
  locale: {
    locale: navigator.language.split("-")[0],
    fallback: "en",
    messages: { en, fr },
  },
  // keep the underlined inputs of Vuetify 2
  defaults: {
    VTextField: { variant: "underlined" },
    VTextarea: { variant: "underlined" },
    VSelect: { variant: "underlined" },
  },
  icons: {
    defaultSet: "mdi",
  },
  theme: {
    defaultTheme: "system",
    themes: {
      light: { colors },
      dark: { colors },
    },
  },
});
