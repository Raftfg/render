<template>
  <section class="app-sidebar">
    <nav class="sidebar sidebar-offcanvas" id="sidebar" :class="{ 'active': isSideNavOpen }">
      <ul class="nav">
        <!-- Dashboard -->
        <li class="nav-item font-weight-bold" :class="{ 'active': $route.name === 'super-admin-dashboard' }">
          <router-link class="nav-link" :to="{ name: 'super-admin-dashboard' }">
            <span class="menu-title">Tableau de bord</span>
            <i class="mdi mdi-home menu-icon text-white"></i>
          </router-link>
        </li>
        
        <!-- Hôpitaux (SaaS) -->
        <li class="nav-item font-weight-bold" :class="{ 'active': $route.name === 'super-admin-hospitals' }">
          <router-link class="nav-link" :to="{ name: 'super-admin-hospitals' }">
            <span class="menu-title">Hôpitaux (SaaS)</span>
            <i class="mdi mdi-hospital-building menu-icon text-white"></i>
          </router-link>
        </li>
        
        <!-- Plans & Tarifs -->
        <li class="nav-item font-weight-bold" :class="{ 'active': $route.name === 'super-admin-plans' }">
          <router-link class="nav-link" :to="{ name: 'super-admin-plans' }">
            <span class="menu-title">Plans & Tarifs</span>
            <i class="mdi mdi-currency-usd menu-icon text-white"></i>
          </router-link>
        </li>
        
        <!-- Logs d'Audit -->
        <li class="nav-item font-weight-bold" :class="{ 'active': $route.name === 'super-admin-audit' }">
          <router-link class="nav-link" :to="{ name: 'super-admin-audit' }">
            <span class="menu-title">Logs & Audit</span>
            <i class="mdi mdi-history menu-icon text-white"></i>
          </router-link>
        </li>
      </ul>
    </nav>
  </section>
</template>

<script>
export default {
  name: "SidebarSuperAdmin",
  props: {
    isSideNavOpen: {
      type: Boolean,
      default: true
    }
  },
  mounted() {
    const body = document.querySelector("body");
    document.querySelectorAll(".sidebar .nav-item").forEach(function (el) {
      el.addEventListener("mouseover", function () {
        if (body.classList.contains("sidebar-icon-only")) {
          el.classList.add("hover-open");
        }
      });
      el.addEventListener("mouseout", function () {
        if (body.classList.contains("sidebar-icon-only")) {
          el.classList.remove("hover-open");
        }
      });
    });
  }
};
</script>

<style scoped>
.sidebar, .nav, .nav-item, .nav-link {
  border: none !important;
  border-bottom: none !important;
  border-top: none !important;
  box-shadow: none !important;
}

.nav-item,
.nav-link {
  font-family: "Montserrat", sans-serif;
}
</style>
