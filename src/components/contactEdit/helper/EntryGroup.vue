<template>
  <FieldGroup ref="group" :label="label">
    <template #leading><AppIcon :name="icon" /></template>
    <div v-for="(entry, index) in entries" :key="index" class="entry">
      <div class="entry__fields"><slot :entry="entry" :index="index" /></div>
      <div class="entry__actions">
        <slot name="actions" :entry="entry" />
        <IconButton
          variant="quiet"
          :label="
            entries.length > 1
              ? $t('edit.removeNumbered', { noun, number: index + 1 })
              : $t('edit.remove', { noun })
          "
          @click="remove(index)"
        >
          <AppIcon name="delete" />
        </IconButton>
      </div>
    </div>
    <template v-if="entries.length < max" #actions>
      <Button variant="quiet" class="entry-add" @click="add()">
        <template #leading><AppIcon name="add" /></template>
        {{ $t("edit.add", { noun }) }}
      </Button>
    </template>
  </FieldGroup>
</template>

<style scoped>
.entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--kd-space-1);
}
.entry__fields {
  display: grid;
  gap: var(--kd-space-2);
}
/* level with the first field, below its label */
.entry__actions {
  display: flex;
  flex-direction: column;
  padding-top: 2rem;
}
</style>

<script>
import { Button, FieldGroup, IconButton } from "@despokd/kd-design-system-vue";
import AppIcon from "@/components/AppIcon.vue";

// fields of which a contact can have several, such as phone numbers
export default {
  name: "entry-group",
  components: { AppIcon, Button, FieldGroup, IconButton },
  props: {
    label: { type: String, required: true },
    /** one entry in words, such as "phone number" */
    noun: { type: String, required: true },
    icon: { type: String, required: true },
    entries: { type: Array, required: true },
    max: { type: Number, default: Infinity },
  },
  emits: ["add", "remove"],
  methods: {
    async add() {
      this.$emit("add");
      await this.$nextTick();
      // the new entry comes last
      const entry = [...this.$refs.group.$el.querySelectorAll(".entry")].at(-1);
      entry?.querySelector("input:not([type=checkbox]), textarea")?.focus();
    },
    async remove(index) {
      this.$emit("remove", index);
      await this.$nextTick();
      this.$refs.group.$el.querySelector(".entry-add")?.focus();
    },
  },
};
</script>
