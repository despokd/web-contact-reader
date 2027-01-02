<template>
  <EntryGroup
    v-slot="{ entry }"
    :label="$t('adr.label')"
    :noun="$t('adr.noun')"
    icon="pin"
    :entries="adr"
    @add="adr.push({ adr: Array(7).fill(''), type: ['home'] })"
    @remove="adr.splice($event, 1)"
  >
    <TypeSelect v-model:types="entry.type" :kinds="kinds" />
    <template v-if="isExpanded">
      <TextField v-model:value="entry.adr[0]" :label="$t('adr.line1')" />
      <TextField v-model:value="entry.adr[1]" :label="$t('adr.line2')" />
    </template>
    <TextField v-model:value="entry.adr[2]" :label="$t('adr.street')" />
    <TextField v-model:value="entry.adr[3]" :label="$t('adr.city')" />
    <div class="pair">
      <TextField v-model:value="entry.adr[4]" :label="$t('adr.state')" />
      <TextField v-model:value="entry.adr[5]" :label="$t('adr.zip')" />
    </div>
    <TextField v-model:value="entry.adr[6]" :label="$t('adr.country')" />
    <div class="buttons">
      <Button
        variant="secondary"
        :href="
          'https://www.google.com/maps/place/' + encodeURIComponent(toText(entry.adr))
        "
        target="_blank"
        rel="noopener"
        :aria-label="$t('adr.mapsLabel')"
      >
        <template #leading><AppIcon name="pin" /></template>
        {{ $t("adr.maps") }}
      </Button>
      <Button
        variant="quiet"
        :aria-expanded="isExpanded"
        @click="isExpanded = !isExpanded"
      >
        {{ $t("adr.more") }}
      </Button>
    </div>
  </EntryGroup>
</template>

<style scoped>
.pair {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: var(--kd-space-1);
}
.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--kd-space-1);
}
</style>

<script>
import { Button, TextField } from "@despokd/kd-design-system-vue";
import AppIcon from "@/components/AppIcon.vue";
import EntryGroup from "@/components/contactEdit/helper/EntryGroup.vue";
import TypeSelect from "@/components/contactEdit/helper/TypeSelect.vue";

const kinds = ["pref", "home", "work", null];

export default {
  name: "contact-edit-adr",
  components: { AppIcon, Button, EntryGroup, TextField, TypeSelect },
  props: {
    adr: {
      default: () => [],
      type: Array,
    },
  },
  data: () => ({ isExpanded: false, kinds }),
  methods: {
    toText: (adr) => adr.filter(Boolean).join(" "),
  },
};
</script>
