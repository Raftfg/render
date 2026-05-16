<template>
  <b-form-input
    v-bind="$attrs"
    :class="['ui-input', $attrs.class]"
    v-on="$listeners"
  />
</template>

<script>
export default {
  name: "UiInput",
  inheritAttrs: false,
};
</script>

<style scoped>
.ui-input {
  border-radius: 12px;
}
</style>

