<template>
  <Switch
    :value="$i18n.locale"
    :label="$t('language')"
    :options="options"
    variant="dropdown"
    minimal
    @update:value="chooseLanguage"
  />
</template>

<script>
import { Switch } from "@despokd/kd-design-system-vue";
import { chooseLanguage } from "@/plugins/i18n";

export default {
  name: "language-switch",
  components: { Switch },
  data: () => ({
    options: [
      { value: "en", label: "English", lang: "en" },
      { value: "de", label: "Deutsch", lang: "de" },
    ],
  }),
  methods: { chooseLanguage },
};
</script>
