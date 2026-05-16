<template>
  <b-modal
    ref="modal"
    v-bind="$attrs"
    :title="title"
    :header-bg-variant="headerBgVariant"
    :header-text-variant="headerTextVariant"
    :body-class="bodyClass"
    :dialog-class="dialogClass"
    :content-class="contentClass"
    v-on="$listeners"
  >
    <slot />
    <template #modal-footer>
      <slot name="footer" />
    </template>
  </b-modal>
</template>

<script>
export default {
  name: "UiModal",
  inheritAttrs: false,
  props: {
    title: {
      type: String,
      default: "",
    },
    headerBgVariant: {
      type: String,
      default: "primary",
    },
    headerTextVariant: {
      type: String,
      default: "light",
    },
    bodyClass: {
      type: [String, Array, Object],
      default: () => ["ui-modal__body"],
    },
    dialogClass: {
      type: [String, Array, Object],
      default: () => ["ui-modal__dialog"],
    },
    contentClass: {
      type: [String, Array, Object],
      default: () => ["ui-modal__content"],
    },
  },
  methods: {
    show() {
      return this.$refs.modal && this.$refs.modal.show();
    },
    hide(trigger) {
      return this.$refs.modal && this.$refs.modal.hide(trigger);
    },
  },
};
</script>

<style scoped>
.ui-modal__content {
  border-radius: var(--app-radius-lg);
  overflow: hidden;
}
.ui-modal__dialog {
  margin-top: 2rem;
}
.ui-modal__body {
  color: var(--app-text);
}
</style>

