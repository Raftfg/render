<template>
  <b-form-select
    v-bind="$attrs"
    :class="['ui-select', $attrs.class]"
    v-on="$listeners"
  >
    <slot />
  </b-form-select>
</template>

<script>
export default {
  name: "UiSelect",
  inheritAttrs: false,
};
</script>

<style scoped>
.ui-select {
  border-radius: 12px;
}
</style>

