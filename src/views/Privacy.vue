<template>
  <div class="privacy">
    <v-col cols="12" class="legal">
      <h2>Contact reader</h2>
      <!-- static, trusted text from ./legal.js -->
      <div v-html="appPrivacy"></div>

      <h2>General privacy policy</h2>
      <div v-html="privacyPolicy"></div>
    </v-col>
  </div>
</template>

<script>
import { appPrivacy, privacyPolicy } from "./legal.js";

export default {
  data: () => ({
    appPrivacy,
    privacyPolicy,
  }),
};
</script>
