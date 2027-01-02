<template>
  <div class="text-page">
    <Title :level="1">Privacy</Title>
    <Article>
      <h2>Contact reader</h2>
      <!-- static, trusted text from ./legal.js -->
      <div v-html="appPrivacy"></div>

      <h2>General privacy policy</h2>
      <div v-html="privacyPolicy"></div>
    </Article>
  </div>
</template>

<script>
import { Article, Title } from "@despokd/kd-design-system-vue";
import { appPrivacy, privacyPolicy } from "./legal.js";

export default {
  components: { Article, Title },
  data: () => ({
    appPrivacy,
    privacyPolicy,
  }),
};
</script>
