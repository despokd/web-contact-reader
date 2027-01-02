<template>
  <EntryGroup
    v-slot="{ entry }"
    label="Address"
    noun="address"
    icon="pin"
    :entries="adr"
    @add="adr.push({ adr: Array(7).fill(''), type: ['home'] })"
    @remove="adr.splice($event, 1)"
  >
    <TypeSelect v-model:types="entry.type" :kinds="kinds" />
    <template v-if="isExpanded">
      <TextField v-model:value="entry.adr[0]" label="Address line 1" />
      <TextField v-model:value="entry.adr[1]" label="Address line 2" />
    </template>
    <TextField v-model:value="entry.adr[2]" label="Street" />
    <TextField v-model:value="entry.adr[3]" label="City" />
    <div class="pair">
      <TextField v-model:value="entry.adr[4]" label="State" />
      <TextField v-model:value="entry.adr[5]" label="Zip code" />
    </div>
    <TextField v-model:value="entry.adr[6]" label="Country" />
    <div class="buttons">
      <Button
        variant="secondary"
        :href="'https://www.google.com/maps/place/' + encodeURIComponent(toText(entry.adr))"
        target="_blank"
        rel="noopener"
        aria-label="Maps, search this address on Google Maps in a new tab"
      >
        <template #leading><AppIcon name="pin" /></template>
        Maps
      </Button>
      <Button variant="quiet" :aria-expanded="isExpanded" @click="isExpanded = !isExpanded">
        Additional address lines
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

const kinds = [
  { name: "Default", value: "pref" },
  { name: "Home", value: "home" },
  { name: "Work", value: "work" },
  { name: "Other", value: null },
];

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
