<template>
  <b-navbar id="template-header" class="navbar default-layout-navbar col-lg-12 col-12 p-0 fixed-top d-flex flex-row"
    toggleable="lg">
    <div class="text-center navbar-brand-wrapper d-flex align-items-top justify-content-center">
      <router-link class="navbar-brand brand-logo" to="/home">
        <img src="@/assets/images/medkey4.png" alt="profile" style="width: 125px; height: 65px" />
      </router-link>

      <router-link class="navbar-brand brand-logo-mini" to="/">
        <img src="@/assets/images/medkey4.png" alt="logo" style="width: 125px; height: 65px" />
      </router-link>
    </div>
    <div class="navbar-menu-wrapper d-flex align-items-center ml-auto ml-lg-0" style="background-color: var(--clr-main);">
      <!-- <button class="navbar-toggler navbar-toggler align-self-center d-lg-block font-weight-bold" type="button"
        @click="toggleSidebar()">
        <span class="mdi mdi-menu font-weight-bold text-white"></span>
      </button> -->
      <div class="search-field d-none d-md-block d-flex align-items-center">
        <div class="nav-profile-text d-flex align-items-center">
          <router-link class="nav-link" to="/home">
            <span class="mb-0 text-white font-weight-bold">Accueil
              <i class="mdi mdi-home page-title-icon bg-gradient-success text-white mr-2 font-weight-bold"></i></span>
          </router-link>

          <!-- Module Switcher Shortcut -->
          <b-nav-item-dropdown left class="modules-dropdown ml-2" no-caret>
            <template slot="button-content">
              <div class="btn btn-sm btn-light d-flex align-items-center font-weight-bold py-2" style="border-radius: 20px; color: var(--clr-main);">
                <i class="mdi mdi-grid mr-1"></i> Modules
              </div>
            </template>
            
            <div class="dropdown-header text-uppercase font-weight-bold">Accès Rapide</div>
            
            <b-dropdown-item v-if="hasPermission('Voir_module_patient')" to="/patients/list">
              <i class="mdi mdi-account-group mr-2 text-primary"></i> Patients
            </b-dropdown-item>
            
            <b-dropdown-item v-if="hasPermission('Voir_module_mouvement') || hasPermission('voir_module_movment')" to="/movments/list">
              <i class="mdi mdi-walk mr-2 text-info"></i> Mouvements
            </b-dropdown-item>
            
            <b-dropdown-item v-if="hasPermission('Voir_module_Service') || hasPermission('voir_module_medicalservices')" to="/medical-services/service/urgences">
              <i class="mdi mdi-hospital-marker mr-2 text-danger"></i> Services Médicaux
            </b-dropdown-item>
            
            <b-dropdown-item v-if="hasPermission('Voir_module_payment')" to="/service/facturation">
              <i class="mdi mdi-receipt mr-2 text-warning"></i> Facturations
            </b-dropdown-item>
            
            <b-dropdown-item v-if="hasPermission('Voir_module_pharmacie')" :to="{ path: '/pharmacy/sale', query: { type: 'P' } }">
              <i class="mdi mdi-pill mr-2 text-success"></i> Caisse Pharmacie
            </b-dropdown-item>

            <b-dropdown-item v-if="hasPermission('Voir_module_cash')" :to="{ path: '/caisse/payement', query: { type: 'A' } }">
              <i class="mdi mdi-cash-register mr-2 text-dark"></i> Caisse Prestation
            </b-dropdown-item>
            
            <b-dropdown-item v-if="hasPermission('Voir_module_hospitalisation')" to="/hospitalization/bed/list">
              <i class="mdi mdi-bed-empty mr-2 text-primary"></i> Hospitalisations
            </b-dropdown-item>
            
            <b-dropdown-item v-if="hasPermission('Voir_module_stock')" to="/medicaments/list">
              <i class="mdi mdi-package-variant-closed mr-2 text-secondary"></i> Stocks
            </b-dropdown-item>

            <b-dropdown-item v-if="hasPermission('Voir_module_Rapport')" to="/rapport_statistique/list">
              <i class="mdi mdi-chart-bar mr-2 text-success"></i> Rapports
            </b-dropdown-item>

            <b-dropdown-item v-if="hasPermission('Voir_module_Configuration')" to="/payement/configuration">
              <i class="mdi mdi-settings mr-2 text-muted"></i> Configuration
            </b-dropdown-item>

            <b-dropdown-divider></b-dropdown-divider>
            <b-dropdown-item to="/home" class="text-center font-weight-bold">
              Tous les modules
            </b-dropdown-item>
          </b-nav-item-dropdown>
        </div>
      </div>
      <b-navbar-nav class="navbar-nav-right ml-auto">
        <b-nav-item-dropdown right class="nav-profile">
          <template slot="button-content">
            <span
              class="nav-link dropdown-toggle"
              id="profileDropdown"
              href="javascript:void(0);"
              data-toggle="dropdown"
              aria-expanded="false"
            >
              <div class="nav-profile-img">
                <router-link to="/profile/list">
                  <img src="@/assets/images/user.png" alt="image" />
                  <span class="availability-status online"></span>
                </router-link>
              </div>
              <div class="nav-profile-text">
                <p class="mb-1 text-white font-weight-bold">
                  {{ userDisplayName }}
                </p>
              </div>
            </span>
          </template>

          <b-dropdown-item v-if="user">
            <router-link to="/profile/list">
              <i class="mdi mdi-account mr-2 text-success"></i>
              {{ userFullName }}
              <br v-if="userRole" />
              <span v-if="userRole">({{ userRole }})</span>
            </router-link>
          </b-dropdown-item>

          <b-dropdown-item v-else disabled>
            <i class="mdi mdi-account mr-2 text-muted"></i>
            Utilisateur non connecté
          </b-dropdown-item>

          <b-dropdown-item @click="logout" class="logout-item d-flex align-items-center">
            <i class="mdi mdi-logout mr-2 text-danger"></i>
            <span class="font-weight-bold">Déconnexion</span>
          </b-dropdown-item>
        </b-nav-item-dropdown>
      </b-navbar-nav>
      <button class="navbar-toggler navbar-toggler-right align-self-center" type="button" @click="toggleMobileSidebar()">
        <span class="mdi mdi-menu"></span>
      </button>
    </div>
  </b-navbar>
</template>

<script>
import { LoginService, setLoggedIn } from "@/_services";
import { tenantStorage } from "@/_services/caller.services";

export default {
  name: "app-header",

  data() {
    const getUser = () => {
      try {
        const userStr = tenantStorage.getItem("user") || localStorage.getItem("user");
        return userStr ? JSON.parse(userStr) : null;
      } catch (e) {
        console.error("Erreur lors de la récupération de l'utilisateur:", e);
        return null;
      }
    };

    return {
      user: getUser(),
      permissions: JSON.parse(localStorage.getItem("permission")) || [],
    };
  },

  computed: {
    userFullName() {
      if (!this.user) return "Utilisateur";

      const name = this.user.name || "";
      const prenom = this.user.prenom || "";

      return [name, prenom].filter(Boolean).join(" ").trim() || "Utilisateur";
    },

    userDisplayName() {
      if (!this.user) return "Mon profil";

      const name = this.user.name || "";
      const prenom = this.user.prenom ? this.user.prenom.charAt(0) + "." : "";

      return [name, prenom].filter(Boolean).join(" ").trim() || "Mon profil";
    },

    userRole() {
      if (!this.user || !this.user.roles || !Array.isArray(this.user.roles) || this.user.roles.length === 0) {
        return null;
      }

      return this.user.roles[0] && this.user.roles[0].name ? this.user.roles[0].name : null;
    },
  },

  methods: {
    toggleSidebar: () => {
      document.querySelector("body").classList.toggle("sidebar-icon-only");
    },
    hasPermission(permission) {
      if (!this.permissions) return false;
      const permissionLower = permission.toLowerCase();
      return this.permissions.some(p => p.toLowerCase() === permissionLower);
    },
    toggleMobileSidebar: () => {
      const sidebar = document.querySelector("#sidebar");
      sidebar.classList.toggle("active");

      // Toggle overlay
      let overlay = document.querySelector(".sidebar-overlay");
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "sidebar-overlay";
        overlay.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:998;opacity:0;transition:opacity 0.25s ease;pointer-events:none;";
        document.body.appendChild(overlay);
        // Force reflow
        overlay.offsetHeight;
        overlay.style.opacity = "1";
        overlay.style.pointerEvents = "auto";
        overlay.addEventListener("click", () => {
          sidebar.classList.remove("active");
          overlay.style.opacity = "0";
          overlay.style.pointerEvents = "none";
          setTimeout(() => overlay.remove(), 250);
        });
      } else {
        const isActive = sidebar.classList.contains("active");
        if (isActive) {
          overlay.style.opacity = "0";
          overlay.style.pointerEvents = "none";
          setTimeout(() => overlay.remove(), 250);
        } else {
          overlay.style.opacity = "1";
          overlay.style.pointerEvents = "auto";
        }
      }
    },
    logout() {
      // Effectuer la déconnexion (API + nettoyage local)
      const performLocalLogout = () => {
        tenantStorage.clear();

        localStorage.removeItem("user");
        localStorage.removeItem("access_token");
        localStorage.removeItem("hospital_id");
        localStorage.removeItem("hospital");
        localStorage.removeItem("permissions");
        localStorage.removeItem("role");

        setLoggedIn(false);
        window.location.replace("/auth-pages/login");
      };

      LoginService.logout()
        .then((res) => {
          console.log(res);
          performLocalLogout();
        })
        .catch((err) => {
          console.warn("Erreur lors de la déconnexion API, déconnexion locale effectuée:", err);
          performLocalLogout();
        });
    },
  },
};
</script>

<style scoped>
::v-deep .nav-profile .dropdown-menu {
  min-width: 200px;
  max-width: 260px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: none;
  margin-top: 10px;
  right: 0 !important;
  left: auto !important;
}

::v-deep .modules-dropdown .dropdown-menu {
  min-width: 280px;
  border-radius: 12px;
  padding: 10px;
  box-shadow: 0 15px 35px rgba(0,0,0,0.25);
  border: 1px solid #eee;
  margin-top: 15px;
}

::v-deep .modules-dropdown .dropdown-header {
  padding: 10px 15px;
  font-size: 0.75rem;
  letter-spacing: 1px;
  color: #888;
}

::v-deep .modules-dropdown .dropdown-item {
  border-radius: 8px;
  margin-bottom: 4px;
  padding: 12px 20px;
  display: flex !important;
  align-items: center;
  font-weight: 600;
  color: #333;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

::v-deep .modules-dropdown .dropdown-item i {
  font-size: 1.2rem;
  width: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

::v-deep .modules-dropdown .dropdown-item:hover, 
::v-deep .modules-dropdown .dropdown-item:focus,
::v-deep .modules-dropdown .dropdown-item.active {
  background-color: var(--clr-main) !important;
  color: #fff !important;
  transform: translateX(8px);
}

::v-deep .modules-dropdown .dropdown-item:hover i,
::v-deep .modules-dropdown .dropdown-item.active i {
  color: #fff !important;
}

::v-deep .nav-profile .dropdown-menu {
  min-width: 220px;
  max-width: 320px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: none;
  margin-top: 10px;
  right: 0 !important;
  left: auto !important;
  overflow: hidden;
}

::v-deep .nav-profile .dropdown-item {
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  width: 100%;
  white-space: normal; /* Permet le retour à la ligne pour les noms très longs */
  word-break: break-word;
}

::v-deep .nav-profile .dropdown-item a {
  text-decoration: none !important;
  color: inherit;
  display: flex;
  align-items: center;
  width: 100%;
}

::v-deep .nav-profile .dropdown-item.logout-item {
  color: #dc3545;
  display: flex !important;
  align-items: center;
  justify-content: flex-start;
}

::v-deep .nav-profile .dropdown-item.logout-item:hover {
  background-color: #fff5f5;
}

::v-deep .nav-profile .nav-profile-text {
  max-width: 150px;
  overflow: hidden;
}

::v-deep .nav-profile .nav-profile-text p {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0 !important;
}

@media (max-width: 575.98px) {
  ::v-deep .nav-profile .dropdown-menu {
    min-width: 200px;
    max-width: 280px;
    right: 0;
    left: auto;
  }
  .nav-profile-text {
    display: none; /* Cache le nom sur mobile pour gagner de l'espace */
  }
}
</style>

