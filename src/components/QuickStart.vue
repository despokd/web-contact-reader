<template>
  <v-banner v-model="open" lines="two">
    <template #prepend>
      <v-avatar size="40" icon="mdi-hand-right"></v-avatar>
    </template>
    <v-banner-text>{{ $t("quickStart") }}</v-banner-text>
    <template #actions>
      <v-btn variant="text">
        {{ $t("createContact") }}
      </v-btn>
      <v-btn variant="text">
        {{ $t("importVcf") }}
      </v-btn>
    </template>
  </v-banner>
</template>

<script>
export default {
  data: () => ({
    open: true,
  }),
};
</script>
