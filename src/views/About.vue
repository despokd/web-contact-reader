<template>
  <div class="text-page">
    <Title :level="1">{{ $t("pages.About") }}</Title>
    <Article>
      <p>
        {{ $t("about.text") }}
      </p>
      <p>&copy; {{ year }} Kilian Domaratius</p>
      <p>
        <Link
          href="https://github.com/despokd/web-contact-reader"
          target="_blank"
          :new-tab-label="$t('newTab')"
          >{{ $t("about.github") }}</Link
        >
      </p>
      <p>
        <Link :href="$router.resolve({ name: 'Privacy' }).href">{{
          $t("about.privacy")
        }}</Link>
      </p>
      <h2>{{ $t("about.imprint") }}</h2>
      <!-- from Directus, see directus-texts.js -->
      <div v-html="imprint[$i18n.locale]"></div>
    </Article>
  </div>
</template>

<script>
import { Article, Link, Title } from "@despokd/kd-design-system-vue";
import imprint from "virtual:directus/imprint";

export default {
  components: { Article, Link, Title },
  data: () => ({
    year: new Date().getFullYear(),
    imprint,
  }),
};
</script>
