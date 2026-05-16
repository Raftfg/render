<template>
  <b-card v-bind="$attrs" :class="cardClasses" v-on="$listeners">
    <slot />
  </b-card>
</template>

<script>
export default {
  name: "UiCard",
  inheritAttrs: false,
  props: {
    elevated: {
      type: Boolean,
      default: true,
    },
  },
  computed: {
    cardClasses() {
      const extra = this.$attrs.class;
      return [
        "ui-card",
        this.elevated ? "ui-card--elevated" : null,
        extra,
      ];
    },
  },
};
</script>

<style scoped>
.ui-card {
  border-radius: var(--app-radius-md);
  border: 1px solid var(--app-border-color);
  background: var(--app-surface);
}
.ui-card--elevated {
  box-shadow: var(--app-shadow-sm);
}
</style>

