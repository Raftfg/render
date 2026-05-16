<template>
  <section class="main-view layout-configuration-view">
    <div class="container-scroller">
      <Header />
      <div class="container-fluid page-body-wrapper">
        <sidebarConfiguration />
        <div class="main-panel">
          <div class="content-wrapper configuration-content-wrapper">
            <router-view :key="$route.fullPath"></router-view>
          </div>
          <Footer/>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import Header from "../../../layout/partials/Header";
import sidebarConfiguration from "./Sidebar-configuration.vue";
import Footer from "../../../layout/partials/Footer";

export default {
  name: "layoutConfiguration",
  components: {
    Header,
    sidebarConfiguration,
    Footer
  }
}
</script>

<style scoped>
.configuration-content-wrapper {
  min-height: 60vh;
  display: block;
  position: relative;
  /* z-index: 1050; - Supprimé car il passait au-dessus du menu Modules du Header */
}
</style>
