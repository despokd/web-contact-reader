import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import globals from "globals";

export default [
  { ignores: ["dist/**"] },
  js.configs.recommended,
  ...pluginVue.configs["flat/essential"],
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser },
    },
    rules: {
      // edit components intentionally mutate the nested contact copy they receive
      "vue/no-mutating-props": ["error", { shallowOnly: true }],
      // KD's components are called Button, Link, ...; templates tell them from HTML by the capital
      "vue/no-reserved-component-names": "off",
    },
  },
  {
    // route views are named after their route
    files: ["src/views/**/*.vue"],
    rules: { "vue/multi-word-component-names": "off" },
  },
  {
    files: ["*.config.js"],
    languageOptions: { globals: { ...globals.node } },
  },
];
