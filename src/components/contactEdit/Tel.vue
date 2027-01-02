<template>
  <EntryGroup
    v-slot="{ entry }"
    label="Phone"
    noun="phone number"
    icon="phone"
    :entries="tel"
    @add="tel.push({ number: '', type: ['cell'] })"
    @remove="tel.splice($event, 1)"
  >
    <div class="pair">
      <TypeSelect v-model:types="entry.type" :kinds="kinds" />
      <CheckedField
        v-model:value="entry.number"
        label="Phone number"
        inputmode="tel"
        :pattern="pattern"
        message="This is not a complete phone number."
      />
    </div>
  </EntryGroup>
</template>

<style scoped>
.pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
  gap: var(--kd-space-1);
  align-items: start;
}
@media (max-width: 30rem) {
  .pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

<script>
import CheckedField from "@/components/contactEdit/helper/CheckedField.vue";
import EntryGroup from "@/components/contactEdit/helper/EntryGroup.vue";
import TypeSelect from "@/components/contactEdit/helper/TypeSelect.vue";

const kinds = [
  { name: "Default", value: "pref" },
  { name: "Phone", value: "cell" },
  { name: "Mobil", value: "x-mobil" },
  { name: "Voice", value: "voice" },
  { name: "Home", value: "home" },
  { name: "Work", value: "work" },
  { name: "Fax", value: "fax" },
  { name: "Pager", value: "pager" },
  { name: "Other", value: null },
];

const pattern =
  /^\d?(?:(?:[+]?(?:[\d]{1,3}(?:[ ]+|[-.])))?[(]?(?:[\d]{3})[-/)]?(?:[ ]+)?)?(?:[a-zA-Z2-9][a-zA-Z0-9 \-.]{6,})(?:(?:[ ]+|[xX]|(i:ext[.]?)){1,2}(?:[\d]{1,5}))?$/;

export default {
  name: "contact-edit-tel",
  components: { CheckedField, EntryGroup, TypeSelect },
  props: {
    tel: {
      default: () => [],
      type: Array,
    },
  },
  data: () => ({ kinds, pattern }),
};
</script>
