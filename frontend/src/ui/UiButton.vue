<template>
  <b-button
    v-bind="$attrs"
    :variant="resolvedVariant"
    :class="['ui-btn', $attrs.class]"
    v-on="$listeners"
  >
    <slot />
  </b-button>
</template>

<script>
export default {
  name: "UiButton",
  inheritAttrs: false,
  props: {
    variant: {
      type: String,
      default: "primary",
    },
  },
  computed: {
    resolvedVariant() {
      // Keep bootstrap variants but encourage primary/outline-primary for brand alignment
      return this.variant || "primary";
    },
  },
};
</script>

<style scoped>
.ui-btn {
  border-radius: 12px;
  font-weight: 600;
}
</style>

