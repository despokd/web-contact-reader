<template>
  <Switch v-model:value="$i18n.locale" label="Language" :options="options" variant="dropdown" />
</template>

<script>
import { Switch } from "@despokd/kd-design-system-vue";
import { languages } from "../lang";

export default {
  name: "LocaleChanger",
  components: { Switch },
  data: () => ({
    options: languages.map((lang) => ({ value: lang, label: lang.toUpperCase(), lang })),
  }),
};
</script>
