<template>
  <EntryGroup
    label="Website"
    noun="website"
    icon="web"
    :entries="url"
    @add="url.push({ url: 'https://' })"
    @remove="url.splice($event, 1)"
  >
    <template #default="{ entry }">
      <CheckedField
        v-model:value="entry.url"
        label="Website"
        inputmode="url"
        :pattern="pattern"
        message="Enter an address that starts with https:// or http://."
      />
    </template>
    <template #actions="{ entry }">
      <IconButton
        v-if="pattern.test(entry.url)"
        variant="quiet"
        label="Open website in a new tab"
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
