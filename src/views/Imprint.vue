<template>
  <div class="text-page">
    <Title :level="1">{{ $t("pages.Imprint") }}</Title>
    <Article>
      <!-- from Directus, see directus-texts.js -->
      <div v-html="imprint[$i18n.locale]"></div>
    </Article>
  </div>
</template>

<script>
import { Article, Title } from "@despokd/kd-design-system-vue";
import imprint from "virtual:directus/imprint";

export default {
  components: { Article, Title },
  data: () => ({ imprint }),
};
</script>
