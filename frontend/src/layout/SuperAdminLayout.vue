<template>
  <section class="main-view">
    <div class="container-scroller">
      <HeaderSuperAdmin @toggle-sidebar="toggleSidebar" />
      
      <div class="container-fluid page-body-wrapper">
        <SidebarSuperAdmin :isSideNavOpen="isSideNavOpen" @toggle-sidebar="toggleSidebar" />
        
        <div class="main-panel">
          <div class="content-wrapper">
            <transition name="fade" mode="out-in">
              <router-view></router-view>
            </transition>
          </div>
          
          <footer class="footer text-center">
            <div class="d-sm-flex justify-content-center justify-content-sm-between">
              <span class="text-muted text-center text-sm-left d-block d-sm-inline-block">
                &copy; {{ new Date().getFullYear() }} MedKey Super Admin - Tous droits réservés.
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import HeaderSuperAdmin from "./Header-super-admin.vue";
import SidebarSuperAdmin from "./Sidebar-super-admin.vue";

export default {
  name: "SuperAdminLayout",
  components: {
    HeaderSuperAdmin,
    SidebarSuperAdmin,
  },
  data() {
    return {
      isSideNavOpen: true
    }
  },
  methods: {
    toggleSidebar() {
      this.isSideNavOpen = !this.isSideNavOpen;
    }
  }
};
</script>

<style scoped>
.main-content-wrap {
  min-height: 100vh;
}
.app-footer {
  margin-top: 2rem;
  padding: 1rem;
}
</style>
