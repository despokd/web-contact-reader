<template>
  <div class="text-page">
    <Breadcrumb
      :label="$t('breadcrumb')"
      :items="[
        {
          label: $t('pages.Contacts'),
          href: $router.resolve({ name: 'Contacts' }).href,
        },
        { label: $t('pages.Imprint') },
      ]"
    />
    <Title :level="1">{{ $t("pages.Imprint") }}</Title>
    <Article>
      <!-- from Directus, see directus-texts.js -->
      <div v-html="imprint[$i18n.locale]"></div>
    </Article>
  </div>
</template>

<script>
import { Article, Breadcrumb, Title } from "@despokd/kd-design-system-vue";
import imprint from "virtual:directus/imprint";

export default {
  components: { Article, Breadcrumb, Title },
  data: () => ({ imprint }),
};
</script>
