<template>
  <div class="contacts">
    <Title ref="title" :level="1" tabindex="-1">{{ $t("pages.Contacts") }}</Title>

    <ul v-if="contacts.length > 0" class="contacts__list">
      <li v-for="contact in contacts" :key="contact.id">
        <ContactRow
          :contact="contact"
          @edit="editContact(contact)"
          @delete="contactToDelete = contact"
        />
      </li>
    </ul>
    <div v-else-if="loaded" class="contacts__empty">
      <p>{{ $t("contacts.empty") }}</p>
      <Button size="large" @click="newContact()">
        <template #leading><AppIcon name="add" /></template>
        {{ $t("contacts.createFirst") }}
      </Button>
    </div>

    <ActionMenu :label="$t('contacts.manage')">
      <Button full-width variant="secondary" @click="newContact()">
        <template #leading><AppIcon name="person" /></template>
        {{ $t("contacts.create") }}
      </Button>
      <Button full-width variant="secondary" @click="exportContacts()">
        <template #leading><AppIcon name="export" /></template>
        {{ $t("contacts.export") }}
      </Button>
      <Button full-width variant="secondary" @click="openFileInput()">
        <template #leading><AppIcon name="import" /></template>
        {{ $t("contacts.import") }}
      </Button>
      <Button full-width variant="danger" @click="askDeleteAll = true">
        <template #leading><AppIcon name="delete" /></template>
        {{ $t("contacts.deleteAll") }}
      </Button>
    </ActionMenu>

    <input
      ref="fileInput"
      type="file"
      hidden
      accept=".vcf,text/vcard"
      @change="importVcf($event)"
    />

    <ContactEdit
      :open="editOpen"
      :contact="edited"
      @saved="saveContact($event)"
      @deleted="contactToDelete = $event"
      @closed="editOpen = false"
    />

    <ConfirmDialog
      :open="contactToDelete !== null"
      :heading="$t('question.delete')"
      :text="
        $t('question.deleteText', {
          name: contactToDelete?.name.full || $t('question.deleteUnnamed'),
        })
      "
      :confirm-label="$t('question.deleteConfirm')"
      @cancel="contactToDelete = null"
      @confirm="deleteContact(contactToDelete)"
    />
    <ConfirmDialog
      :open="askDeleteAll"
      :heading="$t('question.deleteAll')"
      :text="$t('question.deleteAllText', { count: contacts.length })"
      :confirm-label="$t('question.deleteAllConfirm')"
      @cancel="askDeleteAll = false"
      @confirm="deleteAllContacts()"
    />

    <Toast v-model:open="snackbar.open" :message="snackbar.text" :close-label="$t('close')" />
  </div>
</template>

<style scoped>
.contacts {
  display: grid;
  gap: var(--kd-space-4);
  /* keeps the last contact clear of the action menu */
  padding-block-end: var(--kd-space-5);
}
.contacts__list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.contacts__empty {
  display: grid;
  justify-items: start;
  gap: var(--kd-space-3);
}
.contacts__empty p {
  margin: 0;
}
</style>

<script>
import { ActionMenu, Button, Title, Toast } from "@despokd/kd-design-system-vue";
import AppIcon from "@/components/AppIcon.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import ContactRow from "@/components/ContactRow.vue";
import ContactEdit from "@/components/contactEdit/ContactEdit.vue";
import { openDB } from "idb";
import vCard from "vcf";

const emptyContact = () => ({
  name: {
    full: "",
    short: "",
    prefix: "",
    forename: "",
    middlenames: "",
    surname: "",
    suffix: "",
  },
  org: [],
  img: [],
  tel: [],
  email: [],
  adr: [],
  url: [],
  bday: [],
  note: "",
});

export default {
  name: "contacts",
  components: {
    ActionMenu,
    AppIcon,
    Button,
    ConfirmDialog,
    ContactEdit,
    ContactRow,
    Title,
    Toast,
  },
  data: () => {
    return {
      contacts: [],
      loaded: false,
      editOpen: false,
      edited: emptyContact(),
      contactToDelete: null,
      askDeleteAll: false,
      snackbar: {
        text: "",
        open: false,
      },
    };
  },
  created() {
    this.getContacts();
  },
  methods: {
    openFileInput: function () {
      this.$refs.fileInput.click();
    },
    importVcf: function (event) {
      const file = event.target.files[0];
      event.target.value = ""; // allow importing the same file again

      // Browser is not compatible
      if (!window.FileReader) {
        this.snackbar.text = this.$t("message.incompatible");
        this.snackbar.open = true;
        return;
      }

      // discard if no files given
      if (!file) {
        this.snackbar.text = this.$t("message.noFile");
        this.snackbar.open = true;
        return;
      }

      let fr = new FileReader();
      fr.onload = async () => {
        // parse file to vCard
        let vcfFile = fr.result;
        vcfFile = vcfFile.replace(/[=](\s+)[=](?!$)/gm, "=");
        // the vcf parser only splits on CRLF, but many files use LF line endings
        vcfFile = vcfFile.replace(/\r?\n/g, "\r\n");
        let cards;
        try {
          cards = vCard.parse(vcfFile);
        } catch (error) {
          console.error(error);
          this.snackbar.text = this.$t("message.unreadable");
          this.snackbar.open = true;
          return;
        }

        // add to data db
        await Promise.all(cards.map((card) => addContact(this.formatContact(card))));

        // add to data component
        this.getContacts();
      };
      fr.readAsText(file);
    },
    formatContact: function (card) {
      // set new contact object
      let conNew = emptyContact();

      // set name
      let name = getFieldData(card.get("n"));
      conNew.name.prefix = name[3] !== undefined ? name[3] : "";
      conNew.name.forename = name[1] !== undefined ? name[1] : "";
      conNew.name.middlenames = name[2] !== undefined ? name[2] : "";
      conNew.name.surname = name[0] !== undefined ? name[0] : "";
      conNew.name.suffix = name[4] !== undefined ? name[4] : "";

      // get full name (dirty)
      if (getFieldData(card.get("fn")).length > 0) {
        conNew.name.full = getFieldData(card.get("fn"))[0];
      } else {
        conNew.name.full = "";
        if (conNew.name.prefix != "") conNew.name.full += conNew.name.prefix + " ";
        if (conNew.name.forename != "") conNew.name.full += conNew.name.forename + " ";
        if (conNew.name.middlenames != "")
          conNew.name.full += conNew.name.middlenames + " ";
        if (conNew.name.surname != "") conNew.name.full += conNew.name.surname + " ";
        if (conNew.name.suffix != "") conNew.name.full += ", " + conNew.name.suffix;
      }

      // get short name
      conNew.name.short = conNew.name.forename.charAt(0) + conNew.name.surname.charAt(0);

      // get image
      let img = card.get("photo");
      if (img !== undefined) {
        if (img[0] === undefined) {
          // get single image
          conNew.img[0] = img;
          conNew.img[0].data = getFieldData(img)[0];
          conNew.img[0].src = this.generateImgSrc(img);
        } else {
          // handle multiple images
          img.forEach((element) => {
            let eleImg = element;
            eleImg.data = getFieldData(element)[0];
            eleImg.src = this.generateImgSrc(element);

            conNew.img.push(eleImg);
          });
        }
      }

      // get tel numbers
      let tel = card.get("tel");
      if (tel !== undefined) {
        // check for array (from vCard OBJECT)
        if (card.get("tel")[0] == undefined) {
          conNew.tel.push({
            type: [tel.type],
            number: getFieldData(tel)[0],
          });
        } else {
          tel.forEach((number) => {
            if (!Array.isArray(number.type)) number.type = [number.type];
            conNew.tel.push({
              type: number.type,
              number: getFieldData(number)[0],
            });
          });
        }
      }

      // get emails
      let email = card.get("email");
      if (email !== undefined) {
        // check for array (from vCard OBJECT)
        if (card.get("email")[0] == undefined) {
          conNew.email.push({
            type: [email.type],
            email: getFieldData(email)[0],
          });
        } else {
          email.forEach((email) => {
            if (!Array.isArray(email.type)) email.type = [email.type];
            conNew.email.push({
              type: email.type,
              email: getFieldData(email)[0],
            });
          });
        }
      }

      // get organization
      let org = card.get("org");
      let title = card.get("title");
      if (org !== undefined) {
        // check for array (from vCard OBJECT)
        if (card.get("org")[0] == undefined) {
          conNew.org.push({
            org: getFieldData(org)[0],
            title: title != undefined ? getFieldData(title)[0] : "",
          });
        } else {
          if (!Array.isArray(org.type)) org.type = [org.type];
          org.forEach((org, index) => {
            conNew.org.push({
              org: getFieldData(org)[0],
              title: title != undefined ? getFieldData(title[index])[0] : "",
            });
          });
        }
      }

      // get addresses
      let adr = card.get("adr");
      if (adr !== undefined) {
        // check for array (from vCard OBJECT)
        if (card.get("adr")[0] == undefined) {
          conNew.adr.push({
            type: [adr.type],
            adr: getFieldData(adr),
          });
        } else {
          adr.forEach((adr) => {
            if (!Array.isArray(adr.type)) adr.type = [adr.type];
            conNew.adr.push({
              type: adr.type,
              adr: getFieldData(adr),
            });
          });
        }
      }

      // get websites
      let url = card.get("url");
      if (url !== undefined) {
        // check for array (from vCard OBJECT)
        if (card.get("url")[0] == undefined) {
          conNew.url.push({
            url: getFieldData(url)[0],
          });
        } else {
          url.forEach((url) => {
            conNew.url.push({
              url: getFieldData(url)[0],
            });
          });
        }
      }

      // get birthday
      let bday = card.get("bday");
      let bdayStr;

      if (bday !== undefined) {
        // check for array (from vCard OBJECT)
        if (card.get("bday")[0] == undefined) {
          bdayStr = getFieldData(bday)[0];
          // check for missing year
          if (bdayStr.charAt(0) == "-") {
            bdayStr = bdayStr.replace("-", "0001"); // add default year
          }

          conNew.bday.push({
            bday: bdayStr,
            hint: "",
          });
        } else {
          bday.forEach((bday) => {
            bdayStr = getFieldData(bday)[0];

            // check for missing year
            if (bdayStr.charAt(0) == "-") {
              bdayStr = bdayStr.replace("-", "0001"); // add default year
            }

            // add birthday
            conNew.bday.push({
              bday: bdayStr,
              hint: "",
            });
          });
        }
      }

      // get note
      let note = card.get("note");
      if (note !== undefined) {
        // check for array (from vCard OBJECT)
        // notes are free text: rejoin the ";"-split parts and undo vCard escaping
        const noteText = (field) => unescapeText(getFieldData(field).join(";"));
        if (card.get("note")[0] == undefined) {
          conNew.note = noteText(note);
        } else {
          note.forEach((note, index) => {
            if (index > 0) conNew.note += "\n\n";
            conNew.note += noteText(note);
          });
        }
      }

      return conNew;
    },
    generateImgSrc: (img) => {
      if (img !== undefined) {
        if (img.encoding !== undefined) {
          // base64
          return "data:image/" + img.type + ";base64," + getFieldData(img)[0];
        } else {
          // url
          let data = getFieldData(img);
          if (data[0].substring(0, 3) == "dat") {
            return data[0] + ";" + data[1];
          }
          return data[0];
        }
      }

      // no third-party placeholder image: contacts without a photo show their initials
      return "";
    },
    getContacts() {
      // get entries of database
      getContactsFromDb().then((result) => {
        this.contacts = result;
        this.sortBySurname();
        this.loaded = true;
      });
    },
    sortBySurname() {
      // first by forename
      this.contacts = this.contacts.sort((a, b) =>
        a.name.forename < b.name.forename ? 1 : -1
      );
      // final by surename
      this.contacts = this.contacts.sort((a, b) =>
        a.name.surname > b.name.surname ? 1 : -1
      );
    },
    async deleteContact(contact) {
      // delete contact in db
      await deleteContactDb(contact.id);

      // delete contact in vue data
      let i = this.getContactIndex(contact.id);
      this.contacts = [...this.contacts.slice(0, i), ...this.contacts.slice(i + 1)];
      this.contactToDelete = null;
      this.editOpen = false;
      this.focusTitle();

      // show feedback
      let name = contact.name.full || this.$t("message.contact");
      this.snackbar.text = this.$t("message.deleted", { name });
      this.snackbar.open = true;
    },
    async deleteAllContacts() {
      // delete contacts in db
      await deleteAllContactsDb();

      // delete contacts in vue data
      this.contacts = [];
      this.askDeleteAll = false;

      // show feedback
      this.snackbar.text = this.$t("message.allDeleted");
      this.snackbar.open = true;
    },
    newContact() {
      this.editContact(emptyContact());
    },
    editContact(contact) {
      this.edited = contact;
      this.editOpen = true;
    },
    // the button that had the focus is gone together with its contact
    async focusTitle() {
      await this.$nextTick();
      this.$refs.title.$el.focus();
    },
    async saveContact(updatedContact) {
      // update contact in db
      await saveContactDb(updatedContact);
      this.editOpen = false;

      // update contact in vue data
      if ("id" in updatedContact) {
        this.contacts[this.getContactIndex(updatedContact.id)] = updatedContact;
        // sort contacts
        this.sortBySurname();
        // sorting can move the row, which loses the focus
        this.$nextTick(() => document.getElementById("edit-" + updatedContact.id)?.focus());
      } else {
        // fallback -> add to list
        this.getContacts();
      }

      // show feedback
      this.snackbar.text = this.$t("message.saved", {
        name: updatedContact.name.full || this.$t("message.contact"),
      });
      this.snackbar.open = true;
    },
    getContactIndex(id) {
      return this.contacts.findIndex((element) => {
        return element.id === id;
      });
    },
    exportContacts() {
      let cards = [];

      // format contacts to vCard
      this.contacts.forEach((contact) => {
        let contactCard = new vCard();
        // version
        contactCard.version = "4.0";
        // name
        contactCard.add(
          "n",
          contact.name.surname +
            ";" +
            contact.name.forename +
            ";" +
            contact.name.middlenames +
            ";" +
            contact.name.prefix +
            ";" +
            contact.name.suffix
        );
        // full name
        contactCard.add("fn", contact.name.full);
        contact.org.forEach((org) => {
          contactCard.add("org", org.org);
          contactCard.add("title", org.title);
        });
        // photo
        // TODO test support of urls (current base64)
        contact.img.forEach((img) => {
          contactCard.add("photo", img.src);
        });
        // telephone number
        contact.tel.forEach((tel) => {
          contactCard.add("tel", tel.number, { type: tel.type });
        });
        // address
        contact.adr.forEach((adr) => {
          contactCard.add(
            "adr",
            adr.adr[0] +
              ";" +
              adr.adr[1] +
              ";" +
              adr.adr[2] +
              ";" +
              adr.adr[3] +
              ";" +
              adr.adr[4] +
              ";" +
              adr.adr[5] +
              ";" +
              adr.adr[6],
            { type: adr.type }
          );
        });
        // e-mail
        contact.email.forEach((email) => {
          contactCard.add("email", email.email, { type: email.type });
        });
        // url
        contact.url.forEach((url) => {
          contactCard.add("url", url.url);
        });
        // birthday
        contact.bday.forEach((bday) => {
          const date = toVcfBday(bday.bday);
          if (date) contactCard.add("bday", date);
        });
        // note
        if (contact.note && contact.note.trim() !== "") {
          contactCard.add("note", escapeText(contact.note));
        }

        // add to vCards
        cards.push(contactCard);
      });

      // create vcf file content
      let vcf = cards.map((card) => card.toString()).join(vCard.EOL);

      // create download
      let anchor = document.createElement("a");
      anchor.setAttribute(
        "href",
        "data:text/vcard;charset=utf-8," + encodeURIComponent(vcf)
      );
      anchor.setAttribute("download", "contacts.vcf");
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      // show feedback
      this.snackbar.text = this.$t("message.exported");
      this.snackbar.open = true;
    },
  },
};

// indexedDb version
const dbVersion = 6;

// single shared connection, so the store exists before any read or write
const dbPromise = openDB("ContactReader", dbVersion, {
  upgrade(db) {
    if (!db.objectStoreNames.contains("contacts")) {
      db.createObjectStore("contacts", {
        keyPath: "id",
        autoIncrement: true,
      });
    }
  },
});

async function addContact(contact) {
  const db = await dbPromise;

  // add contact
  await db.add("contacts", contact);
}

async function deleteContactDb(id) {
  const db = await dbPromise;

  // delete entry
  await db.delete("contacts", id);
}

async function deleteAllContactsDb() {
  const db = await dbPromise;

  // delete all entries
  await db.clear("contacts");
}

async function saveContactDb(savedContact) {
  const db = await dbPromise;

  // update contact
  await db.put("contacts", savedContact);
}

async function getContactsFromDb() {
  const db = await dbPromise;
  return await db.getAll("contacts");
}

// vCard (RFC 6350) date: "YYYYMMDD", or "--MMDD" when the year is unknown (stored as 0001)
function toVcfBday(bdayStr) {
  const match = /^(\d{4})-?(\d{2})-?(\d{2})$/.exec(bdayStr || "");
  if (!match) return null;
  return match[1] === "0001" ? `--${match[2]}${match[3]}` : match[1] + match[2] + match[3];
}

// vCard text escaping (RFC 6350 3.4); the vcf library itself drops raw line breaks
function escapeText(str) {
  return str.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

function unescapeText(str) {
  return str.replace(/\\([\\,;nN])/g, (match, char) =>
    char === "n" || char === "N" ? "\n" : char
  );
}

function getFieldData(field) {
  if (field == undefined) return [];
  let dataArr;

  // convert to array if string
  if (field.isArray) {
    dataArr = field;
  } else {
    let dataStr = field.valueOf();
    if (dataStr == undefined) return [];

    // create array
    dataArr = dataStr.split(";");
  }

  // decode quoted printables
  if ("encoding" in field) {
    switch (field.encoding) {
      case "QUOTED-PRINTABLE":
        dataArr.forEach((string, index) => {
          let decodedStr = quoted_printable_decode(string);
          dataArr[index] = decodedStr;
        });
        break;
    }
  }

  // translate charset
  if ("charset" in field) {
    switch (field.charset) {
      case "UTF-8":
        dataArr.forEach((string, index) => {
          let translatedStr = utf8_decode(string);
          dataArr[index] = translatedStr;
        });
        break;
    }
  }

  // return string in array
  return dataArr;
}

function quoted_printable_decode(str) {
  //       discuss at: http://phpjs.org/functions/quoted_printable_decode/
  //      original by: Ole Vrijenhoek
  //      bugfixed by: Brett Zamir (http://brett-zamir.me)
  //      bugfixed by: Theriault
  // reimplemented by: Theriault
  //      improved by: Brett Zamir (http://brett-zamir.me)
  //        example 1: quoted_printable_decode('a=3Db=3Dc');
  //        returns 1: 'a=b=c'
  //        example 2: quoted_printable_decode('abc  =20\r\n123  =20\r\n');
  //        returns 2: 'abc   \r\n123   \r\n'
  //        example 3: quoted_printable_decode('012345678901234567890123456789012345678901234567890123456789012345678901234=\r\n56789');
  //        returns 3: '01234567890123456789012345678901234567890123456789012345678901234567890123456789'
  //        example 4: quoted_printable_decode("Lorem ipsum dolor sit amet=23, consectetur adipisicing elit");
  //        returns 4: 'Lorem ipsum dolor sit amet#, consectetur adipisicing elit'

  var RFC2045Decode1 = /=\r\n/gm,
    // Decodes all equal signs followed by two hex digits
    RFC2045Decode2IN = /=([0-9A-F]{2})/gim,
    // the RFC states against decoding lower case encodings, but following apparent PHP behavior
    // RFC2045Decode2IN = /=([0-9A-F]{2})/gm,
    RFC2045Decode2OUT = function (sMatch, sHex) {
      return String.fromCharCode(parseInt(sHex, 16));
    };
  return str.replace(RFC2045Decode1, "").replace(RFC2045Decode2IN, RFC2045Decode2OUT);
}

function utf8_decode(str_data) {
  //  discuss at: http://phpjs.org/functions/utf8_decode/
  // original by: Webtoolkit.info (http://www.webtoolkit.info/)
  //    input by: Aman Gupta
  //    input by: Brett Zamir (http://brett-zamir.me)
  // improved by: Kevin van Zonneveld (http://kevin.vanzonneveld.net)
  // improved by: Norman "zEh" Fuchs
  // bugfixed by: hitwork
  // bugfixed by: Onno Marsman
  // bugfixed by: Kevin van Zonneveld (http://kevin.vanzonneveld.net)
  // bugfixed by: kirilloid
  //   example 1: utf8_decode('Kevin van Zonneveld');
  //   returns 1: 'Kevin van Zonneveld'

  var tmp_arr = [],
    i = 0,
    ac = 0,
    c1,
    c2,
    c3,
    c4;

  str_data += "";

  while (i < str_data.length) {
    c1 = str_data.charCodeAt(i);
    if (c1 <= 191) {
      tmp_arr[ac++] = String.fromCharCode(c1);
      i++;
    } else if (c1 <= 223) {
      c2 = str_data.charCodeAt(i + 1);
      tmp_arr[ac++] = String.fromCharCode(((c1 & 31) << 6) | (c2 & 63));
      i += 2;
    } else if (c1 <= 239) {
      // http://en.wikipedia.org/wiki/UTF-8#Codepage_layout
      c2 = str_data.charCodeAt(i + 1);
      c3 = str_data.charCodeAt(i + 2);
      tmp_arr[ac++] = String.fromCharCode(
        ((c1 & 15) << 12) | ((c2 & 63) << 6) | (c3 & 63)
      );
      i += 3;
    } else {
      c2 = str_data.charCodeAt(i + 1);
      c3 = str_data.charCodeAt(i + 2);
      c4 = str_data.charCodeAt(i + 3);
      c1 = ((c1 & 7) << 18) | ((c2 & 63) << 12) | ((c3 & 63) << 6) | (c4 & 63);
      c1 -= 0x10000;
      tmp_arr[ac++] = String.fromCharCode(0xd800 | ((c1 >> 10) & 0x3ff));
      tmp_arr[ac++] = String.fromCharCode(0xdc00 | (c1 & 0x3ff));
      i += 4;
    }
  }

  return tmp_arr.join("");
}
</script>
