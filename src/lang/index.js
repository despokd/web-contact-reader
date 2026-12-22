/**
 * The file enables `../plugins/i18n.js` to import all lang messages
 * in a one-shot manner. There should not be any reason to edit this file.
 */

const files = import.meta.glob(["./*.js", "!./index.js"], { eager: true });
const messages = {};

for (const [path, module] of Object.entries(files)) {
  messages[path.replace(/(\.\/|\.js)/g, "")] = module.default;
}

const languages = Object.keys(messages);

export { messages, languages };
