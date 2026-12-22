<template>
  <div class="section-icon">
    <v-icon class="mt-4" color="primary" :aria-label="section + ' section'" role="img">
      {{ icon }}
    </v-icon>
  </div>
</template>

<script>
export default {
  name: "section-icon",
  props: {
    section: { type: String, default: "" },
    icon: { type: String, required: true },
  },
};
</script>
