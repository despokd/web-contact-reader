<template>
  <Row :level="2">
    <template #media>
      <Avatar :src="img?.src" :initials="contact.name.short" alt="" size="small" />
    </template>
    <template #title>{{ contact.name.full }}</template>
    <template v-if="org" #meta>{{
      [org.org, org.title].filter(Boolean).join(", ")
    }}</template>
    <span class="detail">
      <Link v-if="tel" :href="'tel:' + tel.replace(/\s/g, '')">{{ tel }}</Link>
    </span>
    <span class="detail">
      <Link v-if="email" :href="'mailto:' + email">{{ email }}</Link>
    </span>
    <template #actions>
      <IconButton
        :id="'edit-' + contact.id"
        variant="quiet"
        :label="$t('contacts.edit', { name })"
        @click="$emit('edit')"
      >
        <AppIcon name="edit" />
      </IconButton>
      <IconButton
        variant="quiet"
        :label="$t('contacts.delete', { name })"
        @click="$emit('delete')"
      >
        <AppIcon name="delete" />
      </IconButton>
    </template>
  </Row>
</template>

<style scoped>
/* name and actions are enough on a phone */
@media (max-width: 40rem) {
  .detail {
    display: none;
  }
}
</style>

<script>
import { Avatar, IconButton, Link, Row } from "@despokd/kd-design-system-vue";
import AppIcon from "@/components/AppIcon.vue";

export default {
  name: "contact-row",
  components: { AppIcon, Avatar, IconButton, Link, Row },
  props: {
    contact: { type: Object, required: true },
  },
  emits: ["edit", "delete"],
  computed: {
    name() {
      return this.contact.name.full || this.$t("contacts.unnamed");
    },
    img() {
      return this.contact.img.at(-1);
    },
    org() {
      return this.contact.org.at(-1);
    },
    tel() {
      return this.contact.tel.at(-1)?.number;
    },
    email() {
      return this.contact.email.at(-1)?.email;
    },
  },
};
</script>
