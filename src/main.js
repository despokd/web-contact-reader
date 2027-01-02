import "@despokd/kd-design-system/reset.css";
import "@despokd/kd-design-system/base.css";
import "@despokd/kd-design-system/fonts.css";
import "@despokd/kd-design-system/print.css";
import "./app.css";
import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import i18n from "./plugins/i18n";

createApp(App).use(router).use(i18n).mount("#app");
