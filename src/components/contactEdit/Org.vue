<template>
  <EntryGroup
    v-slot="{ entry }"
    :label="$t('org.label')"
    :noun="$t('org.noun')"
    icon="organization"
    :entries="org"
    @add="org.push({ org: '', title: '' })"
    @remove="org.splice($event, 1)"
  >
    <TextField v-model:value="entry.org" :label="$t('org.field')" />
    <TextField v-model:value="entry.title" :label="$t('org.title')" />
  </EntryGroup>
</template>

<script>
import { TextField } from "@despokd/kd-design-system-vue";
import EntryGroup from "@/components/contactEdit/helper/EntryGroup.vue";

export default {
  name: "contact-edit-org",
  components: { EntryGroup, TextField },
  props: {
    org: {
      default: () => [],
      type: Array,
    },
  },
};
</script>
