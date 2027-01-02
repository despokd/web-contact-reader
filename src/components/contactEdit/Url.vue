<template>
  <EntryGroup
    :label="$t('url.label')"
    :noun="$t('url.noun')"
    icon="web"
    :entries="url"
    @add="url.push({ url: 'https://' })"
    @remove="url.splice($event, 1)"
  >
    <template #default="{ entry }">
      <CheckedField
        v-model:value="entry.url"
        :label="$t('url.field')"
        inputmode="url"
        :pattern="pattern"
        :message="$t('url.error')"
      />
    </template>
    <template #actions="{ entry }">
      <IconButton
        v-if="pattern.test(entry.url)"
        variant="quiet"
        :label="$t('url.open')"
        :href="entry.url"
        target="_blank"
        rel="noopener"
      >
        <AppIcon name="open" />
      </IconButton>
    </template>
  </EntryGroup>
</template>

<script>
import { IconButton } from "@despokd/kd-design-system-vue";
import AppIcon from "@/components/AppIcon.vue";
import CheckedField from "@/components/contactEdit/helper/CheckedField.vue";
import EntryGroup from "@/components/contactEdit/helper/EntryGroup.vue";

const pattern = /^(https?):\/\/[^\s$.?#].[^\s]*$/;

export default {
  name: "contact-edit-url",
  components: { AppIcon, CheckedField, EntryGroup, IconButton },
  props: {
    url: {
      default: () => [],
      type: Array,
    },
  },
  data: () => ({ pattern }),
};
</script>
