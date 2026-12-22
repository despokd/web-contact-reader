<template>
  <div class="contact-edit-tel">
    <v-row>
      <v-col cols="1">
        <SectionIcon section="Phone" icon="mdi-phone" />
      </v-col>
      <v-col cols="11">
        <v-container>
          <v-row v-for="(telItem, index) in tel" :key="index">
            <v-col cols="5">
              <v-select
                v-model="telItem.type"
                :items="attr"
                item-title="name"
                item-value="value"
                multiple
                density="compact"
                label="Attributes"
              ></v-select>
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="telItem.number"
                density="compact"
                :rules="[rules.tel]"
                label="Phone number"
              ></v-text-field>
            </v-col>
            <v-col cols="1">
              <v-btn
                color="error"
                icon
                variant="text"
                aria-label="Delete number"
                @click="deleteTel(index)"
                class="ml-n1"
              >
                <v-icon size="small">mdi-delete</v-icon>
              </v-btn>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <v-btn
                color="primary"
                size="small"
                @click="addTel()"
                variant="text"
                style="margin-top: 2px"
                :class="tel.length > 0 ? 'mt-n8' : ''"
              >
                <v-icon start>mdi-plus</v-icon>
                Add phone number
              </v-btn>
            </v-col>
          </v-row>
        </v-container>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import SectionIcon from "@/components/contactEdit/helper/SectionIcon.vue";

export default {
  name: "contact-edit-tel",
  props: {
    tel: {
      default: () => [],
      type: Array,
    },
  },
  components: {
    SectionIcon,
  },
  data: () => {
    return {
      attr: [
        { name: "Default", value: "pref" },
        { name: "Phone", value: "cell" },
        { name: "Mobil", value: "x-mobil" },
        { name: "Voice", value: "voice" },
        { name: "Home", value: "home" },
        { name: "Work", value: "work" },
        { name: "Fax", value: "fax" },
        { name: "Pager", value: "pager" },
        { name: "Other", value: null },
      ],
      rules: {
        tel: (value) => {
          const pattern = /^\d?(?:(?:[+]?(?:[\d]{1,3}(?:[ ]+|[-.])))?[(]?(?:[\d]{3})[-/)]?(?:[ ]+)?)?(?:[a-zA-Z2-9][a-zA-Z0-9 \-.]{6,})(?:(?:[ ]+|[xX]|(i:ext[.]?)){1,2}(?:[\d]{1,5}))?$/;
          return pattern.test(value) || "Invalid number.";
        },
      },
    };
  },
  methods: {
    addTel() {
      this.tel.push({
        number: "",
        type: ["cell"],
      });
    },
    deleteTel(index) {
      this.tel.splice(index, 1);
    },
  },
};
</script>
