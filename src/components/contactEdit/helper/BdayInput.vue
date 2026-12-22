<template>
  <div class="contact-edit-bday-input">
    <v-row>
      <v-col cols="11">
        <v-menu
          v-model="datepicker"
          :close-on-content-click="false"
          :offset="[0, 40]"
          transition="scale-transition"
          min-width="auto"
        >
          <template #activator="{ props }">
            <v-text-field
              density="compact"
              readonly
              :model-value="formattedBday"
              :suffix="hint"
              label="Birthday"
              v-bind="props"
            ></v-text-field>
          </template>
          <v-date-picker
            :model-value="pickerValue"
            :max="max"
            :min="min"
            color="primary"
            @update:model-value="setDate($event)"
          >
          </v-date-picker>
        </v-menu>
      </v-col>
      <v-col cols="1">
        <v-btn
          color="error"
          icon
          variant="text"
          aria-label="Delete birthdate"
          @click="deleteBday()"
          class="ml-n1"
        >
          <v-icon size="small">mdi-delete</v-icon>
        </v-btn>
      </v-col>
    </v-row>
  </div>
</template>

<script>
// birthdays are stored as vCard dates ("YYYY-MM-DD"); year 0001 marks a missing year
const pad = (n, len = 2) => String(n).padStart(len, "0");

function parseVcfDate(str) {
  const match = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(str || "");
  if (!match) return null;
  const date = new Date(2000, Number(match[2]) - 1, Number(match[3]));
  date.setFullYear(Number(match[1])); // avoid the 0-99 => 1900-1999 mapping of the Date constructor
  return date;
}

// Vuetify's date adapter can't show year 1, so the picker shows a leap year instead
const PICKER_PLACEHOLDER_YEAR = 1904;

function toVcfDate(date) {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export default {
  name: "contact-edit-bday-input",
  props: { bday: { type: Object, required: true } },
  emits: ["deleted"],
  data: () => ({
    datepicker: false,
    max: toVcfDate(new Date()),
    min: "1900-01-01",
  }),
  computed: {
    pickerDate() {
      return parseVcfDate(this.bday.bday);
    },
    yearMissing() {
      return this.pickerDate !== null && this.pickerDate.getFullYear() === 1;
    },
    pickerValue() {
      if (!this.yearMissing) return this.pickerDate;
      const date = new Date(this.pickerDate);
      date.setFullYear(PICKER_PLACEHOLDER_YEAR);
      return date;
    },
    formattedBday() {
      const date = this.pickerDate;
      if (!date) return "";
      return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${pad(date.getFullYear(), 4)}`;
    },
    hint() {
      const date = this.pickerDate;
      if (!date) return "";

      // default year, if no year provided
      if (this.yearMissing) return "Year missing";

      // calc age
      const today = new Date();
      let age = today.getFullYear() - date.getFullYear();
      const hadBirthday =
        today.getMonth() > date.getMonth() ||
        (today.getMonth() === date.getMonth() && today.getDate() >= date.getDate());
      if (!hadBirthday) age--;
      return age + " years";
    },
  },
  methods: {
    deleteBday() {
      this.$emit("deleted");
    },
    setDate(date) {
      if (!(date instanceof Date)) return;
      if (this.yearMissing && date.getFullYear() === PICKER_PLACEHOLDER_YEAR) {
        date = new Date(date);
        date.setFullYear(1);
      }
      this.bday.bday = toVcfDate(date);
      this.bday.hint = this.hint;
      this.datepicker = false;
    },
  },
};
</script>
