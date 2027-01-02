<template>
  <FieldGroup :label="$t('name.label')" @input="getNameCombinations()">
    <template #leading><AppIcon name="person" /></template>
    <div class="fields">
      <TextField
        v-if="isExpanded"
        v-model:value="name.prefix"
        :label="$t('name.prefix')"
      />
      <TextField v-model:value="name.forename" :label="$t('name.forename')" />
      <TextField
        v-if="isExpanded"
        v-model:value="name.middlenames"
        :label="$t('name.middlenames')"
      />
      <TextField v-model:value="name.surname" :label="$t('name.surname')" />
      <TextField
        v-if="isExpanded"
        v-model:value="name.suffix"
        :label="$t('name.suffix')"
      />
    </div>
    <template #actions>
      <Button
        variant="quiet"
        :aria-expanded="isExpanded"
        @click="isExpanded = !isExpanded"
      >
        {{ $t("name.more") }}
      </Button>
    </template>
  </FieldGroup>
</template>

<style scoped>
.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
  gap: var(--kd-space-2) var(--kd-space-1);
}
</style>

<script>
import { Button, FieldGroup, TextField } from "@despokd/kd-design-system-vue";
import AppIcon from "@/components/AppIcon.vue";

export default {
  name: "contact-edit-name",
  components: { AppIcon, Button, FieldGroup, TextField },
  props: {
    name: { type: Object, required: true },
  },
  data: () => ({ isExpanded: false }),
  methods: {
    getNameCombinations() {
      // get full name
      this.name.full = "";
      if (this.name.prefix != "") this.name.full += this.name.prefix + " ";
      if (this.name.forename != "") this.name.full += this.name.forename + " ";
      if (this.name.middlenames != "") this.name.full += this.name.middlenames + " ";
      if (this.name.surname != "") this.name.full += this.name.surname;
      if (this.name.suffix != "") this.name.full += ", " + this.name.suffix;

      // get short name
      this.name.short = this.name.forename.charAt(0) + this.name.surname.charAt(0);
    },
  },
};
</script>
