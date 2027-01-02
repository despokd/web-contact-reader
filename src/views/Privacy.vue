<template>
  <div class="text-page">
    <Breadcrumb
      :label="$t('breadcrumb')"
      :items="[
        {
          label: $t('pages.Contacts'),
          href: $router.resolve({ name: 'Contacts' }).href,
        },
        { label: $t('pages.Privacy') },
      ]"
    />
    <Title :level="1">{{ $t("pages.Privacy") }}</Title>
    <Article>
      <h2>{{ $t("appName") }}</h2>
      <!-- static, trusted text from ./legal.js -->
      <div v-html="appPrivacy[$i18n.locale]"></div>

      <h2>{{ $t("privacy.general") }}</h2>
      <!-- from Directus, see directus-texts.js -->
      <div v-html="privacyPolicy[$i18n.locale]"></div>
    </Article>
  </div>
</template>

<script>
import { Article, Breadcrumb, Title } from "@despokd/kd-design-system-vue";
import privacyPolicy from "virtual:directus/privacy_policy";
import { appPrivacy } from "./legal.js";

export default {
  components: { Article, Breadcrumb, Title },
  data: () => ({
    appPrivacy,
    privacyPolicy,
  }),
};
</script>
