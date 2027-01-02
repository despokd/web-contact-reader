<template>
  <EntryGroup
    v-slot="{ entry }"
    label="E-mail"
    noun="e-mail"
    icon="mail"
    :entries="email"
    @add="email.push({ email: '', type: ['home'] })"
    @remove="email.splice($event, 1)"
  >
    <div class="pair">
      <TypeSelect v-model:types="entry.type" :kinds="kinds" />
      <CheckedField
        v-model:value="entry.email"
        label="E-mail"
        inputmode="email"
        :pattern="pattern"
        message="Enter an address such as name@example.com."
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
  { name: "Home", value: "home" },
  { name: "Work", value: "work" },
  { name: "Other", value: null },
];

const pattern =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export default {
  name: "contact-edit-email",
  components: { CheckedField, EntryGroup, TypeSelect },
  props: {
    email: {
      default: () => [],
      type: Array,
    },
  },
  data: () => ({ kinds, pattern }),
};
</script>
