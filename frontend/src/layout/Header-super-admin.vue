<template>
  <b-navbar id="template-header" class="navbar default-layout-navbar col-lg-12 col-12 p-0 fixed-top d-flex flex-row" toggleable="lg">
    <div class="text-center navbar-brand-wrapper d-flex align-items-top justify-content-center">
      <router-link class="navbar-brand brand-logo" to="/super-admin/dashboard">
        <img src="@/assets/images/medkey4.png" alt="logo" style="width: 125px; height: 65px" />
      </router-link>
      <router-link class="navbar-brand brand-logo-mini" to="/super-admin/dashboard">
        <img src="@/assets/images/medkey4.png" alt="logo" style="width: 125px; height: 65px" />
      </router-link>
    </div>

    <div class="navbar-menu-wrapper d-flex align-items-center ml-auto ml-lg-0" style="background-color: #011c61;">
      <div class="search-field d-none d-md-block d-flex align-items-center">
        <div class="nav-profile-text d-flex align-items-center">
          <router-link class="nav-link" to="/super-admin/dashboard">
            <span class="mb-0 text-white font-weight-bold">Super Admin
              <i class="mdi mdi-shield-check page-title-icon text-warning mr-2 font-weight-bold"></i>
            </span>
          </router-link>
        </div>
      </div>

      <b-navbar-nav class="navbar-nav-right ml-auto">
        <b-nav-item-dropdown right class="nav-profile">
          <template slot="button-content">
            <span class="nav-link dropdown-toggle" id="profileDropdown" href="javascript:void(0);" data-toggle="dropdown" aria-expanded="false">
              <div class="nav-profile-img">
                <i class="mdi mdi-account-circle text-white" style="font-size: 2rem;"></i>
              </div>
              <div class="nav-profile-text">
                <p class="mb-1 text-white font-weight-bold ml-2">
                  {{ superAdmin ? superAdmin.name : 'Super Admin' }}
                </p>
              </div>
            </span>
          </template>

          <b-dropdown-item disabled>
            <i class="mdi mdi-shield-account mr-2 text-primary"></i> Administrateur Global
          </b-dropdown-item>
          <div class="dropdown-divider"></div>
          <b-dropdown-item @click="logoutUser" class="logout-item d-flex align-items-center">
            <i class="mdi mdi-logout mr-2 text-danger"></i>
            <span class="font-weight-bold">Déconnexion</span>
          </b-dropdown-item>
        </b-nav-item-dropdown>
      </b-navbar-nav>

      <button class="navbar-toggler navbar-toggler-right align-self-center" type="button" @click="changeSidebarProperties">
        <span class="mdi mdi-menu"></span>
      </button>
    </div>
  </b-navbar>
</template>

<script>
import superAdminService from "@/_services/superAdminService";

export default {
  name: "HeaderSuperAdmin",
  data() {
    return {
      superAdmin: null
    }
  },
  mounted() {
    const adminData = localStorage.getItem('sa_admin');
    if (adminData) {
      try {
        this.superAdmin = JSON.parse(adminData);
      } catch (e) {
        console.error("Failed to parse super admin data");
      }
    }
  },
  methods: {
    changeSidebarProperties() {
      document.querySelector("body").classList.toggle("sidebar-icon-only");
      this.$emit('toggle-sidebar');
    },
    async logoutUser() {
      try {
        await superAdminService.logout();
      } catch (error) {
        console.error("Logout failed", error);
      } finally {
        localStorage.removeItem('sa_access_token');
        localStorage.removeItem('sa_admin');
        this.$router.push({ name: 'super-admin-login' });
      }
    }
  }
};
</script>

<style scoped>
::v-deep .nav-profile .dropdown-menu {
  min-width: 220px;
  max-width: 320px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: none;
  margin-top: 10px;
  right: 0 !important;
  left: auto !important;
}

::v-deep .nav-profile .dropdown-item {
  padding: 12px 16px;
  cursor: pointer;
}

::v-deep .nav-profile .dropdown-item.logout-item {
  color: #dc3545;
}

::v-deep .nav-profile .nav-profile-text p {
  margin-bottom: 0 !important;
}
</style>
