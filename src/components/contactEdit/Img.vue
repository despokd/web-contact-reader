<template>
  <div class="image">
    <Avatar :src="img?.src" :initials="contact.name.short" alt="" />
    <div class="image__buttons">
      <Button variant="secondary" @click="$refs.fileInput.click()">
        <template #leading><AppIcon name="camera" /></template>
        {{ $t(img ? "image.change" : "image.add") }}
      </Button>
      <Button v-if="img" variant="quiet" @click="removeAll()">{{
        $t("image.delete")
      }}</Button>
    </div>

    <input
      ref="fileInput"
      type="file"
      hidden
      accept="image/*"
      @change="readFile($event)"
    />

    <Modal
      :open="openCropper"
      :heading="$t('image.crop')"
      :close-label="$t('close')"
      size="large"
      @update:open="closeCropping()"
    >
      <Loading v-if="loading" :label="$t('image.loading')" />
      <div ref="cropWrap" class="cropper-wrap"></div>
      <template #actions>
        <Button variant="secondary" @click="closeCropping()">{{ $t("cancel") }}</Button>
        <Button :disabled="loading" @click="save()">{{ $t("image.save") }}</Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.image {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--kd-space-3);
  padding-block-end: var(--kd-space-3);
}
.image__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--kd-space-1);
}
</style>

<style>
/* cropper elements are created at runtime, so they can't be styled scoped */
.cropper-wrap cropper-canvas {
  height: 50vh;
}
</style>

<script>
import { Avatar, Button, Loading, Modal } from "@despokd/kd-design-system-vue";
import Cropper from "cropperjs";
import AppIcon from "@/components/AppIcon.vue";

// square selection, image locked inside the canvas
const cropperTemplate = `
<cropper-canvas>
  <cropper-image></cropper-image>
  <cropper-shade hidden></cropper-shade>
  <cropper-handle action="select" plain></cropper-handle>
  <cropper-selection initial-coverage="0.8" aspect-ratio="1" movable resizable outlined>
    <cropper-grid role="grid" bordered covered></cropper-grid>
    <cropper-crosshair centered></cropper-crosshair>
    <cropper-handle action="move" theme-color="rgba(255, 255, 255, 0.35)"></cropper-handle>
    <cropper-handle action="n-resize"></cropper-handle>
    <cropper-handle action="e-resize"></cropper-handle>
    <cropper-handle action="s-resize"></cropper-handle>
    <cropper-handle action="w-resize"></cropper-handle>
    <cropper-handle action="ne-resize"></cropper-handle>
    <cropper-handle action="nw-resize"></cropper-handle>
    <cropper-handle action="se-resize"></cropper-handle>
    <cropper-handle action="sw-resize"></cropper-handle>
  </cropper-selection>
</cropper-canvas>`;

// size of the stored (square) contact image in pixels
const outputSize = 512;

export default {
  name: "contact-edit-img",
  components: { AppIcon, Avatar, Button, Loading, Modal },
  props: {
    contact: { type: Object, required: true },
  },
  data() {
    return {
      openCropper: false,
      loading: true,
    };
  },
  computed: {
    img() {
      return this.contact.img.at(-1);
    },
  },
  created() {
    // not reactive on purpose: Vue must not proxy the cropper's custom elements
    this.cropper = null;
    this.imageSrc = null;
  },
  beforeUnmount() {
    this.destroyCropper();
  },
  methods: {
    readFile(event) {
      const file = event.target.files[0];
      event.target.value = ""; // allow picking the same file again
      if (!file) return;

      this.destroyCropper();
      this.loading = true;
      this.openCropper = true;

      const reader = new FileReader();
      reader.addEventListener("load", (e) => {
        this.imageSrc = e.target.result;
        this.initCropper();
      });
      reader.readAsDataURL(file);
    },
    // the selection is measured on screen, so the dialog has to be open
    async initCropper() {
      await this.$nextTick();
      const wrap = this.$refs.cropWrap;
      if (!this.imageSrc || !wrap || this.cropper || !this.openCropper) return;

      // a fresh <img> each time: destroy() removes it together with the cropper
      const image = document.createElement("img");
      image.alt = "Image to be cropped";
      image.src = this.imageSrc;
      wrap.replaceChildren(image);
      this.cropper = new Cropper(image, { template: cropperTemplate });
      await this.cropper.getCropperImage().$ready();
      await new Promise((resolve) => requestAnimationFrame(resolve)); // wait for the image to be laid out
      this.limitSelectionToImage();
      this.loading = false;
    },
    // keep the selection inside the image (like viewMode 3 in Cropper.js v1)
    limitSelectionToImage() {
      const canvas = this.cropper.getCropperCanvas();
      const image = this.cropper.getCropperImage();
      const selection = this.cropper.getCropperSelection();

      const imageBounds = () => {
        const c = canvas.getBoundingClientRect();
        const i = image.getBoundingClientRect();
        return { x: i.left - c.left, y: i.top - c.top, width: i.width, height: i.height };
      };
      const inside = (rect) => {
        const b = imageBounds();
        return (
          rect.x >= b.x - 1 &&
          rect.y >= b.y - 1 &&
          rect.x + rect.width <= b.x + b.width + 1 &&
          rect.y + rect.height <= b.y + b.height + 1
        );
      };

      selection.addEventListener("change", (event) => {
        if (!inside(event.detail)) event.preventDefault();
      });

      // start with a centered square covering 80% of the image's shorter side
      const b = imageBounds();
      const size = Math.min(b.width, b.height) * 0.8;
      selection.$change(
        b.x + (b.width - size) / 2,
        b.y + (b.height - size) / 2,
        size,
        size,
      );
    },
    closeCropping() {
      this.openCropper = false;
      this.destroyCropper();
    },
    destroyCropper() {
      if (this.cropper) {
        this.cropper.destroy();
        this.cropper = null;
      }
      this.imageSrc = null;
    },
    async save() {
      const canvas = await this.cropper
        .getCropperSelection()
        .$toCanvas({ width: outputSize, height: outputSize });
      const src = canvas.toDataURL("image/jpeg");
      this.contact.img.push({
        data: src.slice("data:image/jpeg;base64,".length),
        encoding: "BASE64",
        src: src,
        type: "jpeg",
      });
      this.closeCropping();
    },
    removeAll() {
      this.contact.img.splice(0);
    },
  },
};
</script>
