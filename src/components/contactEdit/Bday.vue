<template>
  <EntryGroup
    v-slot="{ entry }"
    :label="$t('bday.label')"
    :noun="$t('bday.noun')"
    icon="calendar"
    :entries="bday"
    :max="1"
    @add="bday.push({ bday: null })"
    @remove="bday.splice($event, 1)"
  >
    <DateField
      :value="toField(entry.bday)"
      :label="$t('bday.label')"
      :labels="labels"
      year-optional
      :max="today"
      :hint="hint(entry.bday)"
      @update:value="entry.bday = fromField($event)"
    />
  </EntryGroup>
</template>

<script>
import { DateField } from "@despokd/kd-design-system-vue";
import EntryGroup from "@/components/contactEdit/helper/EntryGroup.vue";

const pad = (n) => String(n).padStart(2, "0");

// birthdays are stored as "YYYY-MM-DD"; year 0001 marks a missing year,
// which DateField writes as "--MM-DD"
function toField(stored) {
  const match = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(stored || "");
  if (!match) return "";
  const [, year, month, day] = match;
  return `${year === "0001" ? "-" : year}-${month}-${day}`;
}

const fromField = (value) => value.replace(/^--/, "0001-") || null;

export default {
  name: "contact-edit-bday",
  components: { DateField, EntryGroup },
  props: {
    bday: {
      default: () => [],
      type: Array,
    },
  },
  data() {
    const now = new Date();
    return {
      today: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    };
  },
  computed: {
    labels() {
      const keys = ["day", "month", "year", "incomplete", "invalid", "range"];
      return Object.fromEntries(keys.map((key) => [key, this.$t(`bday.${key}`)]));
    },
  },
  methods: {
    toField,
    fromField,
    hint(stored) {
      const date = toField(stored);
      if (!date) return undefined;
      if (date.startsWith("--")) return this.$t("bday.noYear");
      const age = this.today.slice(0, 4) - date.slice(0, 4);
      return this.$t("bday.age", this.today.slice(5) < date.slice(5) ? age - 1 : age);
    },
  },
};
</script>
