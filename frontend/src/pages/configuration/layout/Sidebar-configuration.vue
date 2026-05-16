<template>
  <section class="app-sidebar app-sidebar-configuration">
    <nav class="sidebar sidebar-offcanvas" id="sidebar">
      <ul class="nav">
        <li class="nav-item" v-if="hasConfigAccess()">
          <span class="nav-link nav-link-toggle" @click="toggleSection('tenant')" role="button">
            <i class="mdi mdi-settings menu-icon text-white"></i>
            <span class="menu-title">Paramètres</span>
            <i class="mdi menu-arrow" :class="openTenant ? 'mdi-chevron-up' : 'mdi-chevron-down'"></i>
          </span>
          <b-collapse v-model="openTenant" accordion="sidebar-config-accordion">
            <ul class="nav flex-column sub-menu">
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/tenant/info">Établissement</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/department/list">Départements</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/service/list">Services Médicaux</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/service/types-actes">Types d'actes</router-link>
              </li>
            </ul>
          </b-collapse>
        </li>
        <!-- Stocks -->
        <li class="nav-item" v-if="hasPermission('voir_module_stock')">
          <span class="nav-link nav-link-toggle" @click="toggleSection('stocks')" role="button">
            <i class="mdi mdi-package-variant-closed menu-icon text-white"></i>
            <span class="menu-title">Stocks</span>
            <i class="mdi menu-arrow" :class="openStocks ? 'mdi-chevron-up' : 'mdi-chevron-down'"></i>
          </span>
          <b-collapse v-model="openStocks" accordion="sidebar-config-accordion">
            <ul class="nav flex-column sub-menu">
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/store/list">Magasins</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/stock/list">Stocks</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/type-product/list">Types de produit</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/category/list">Catégories</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/conditioning-unit/list">Unités de conditionnement</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/sale-unit/list">Unités de vente</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/administration-route/list">Voies d'administration</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/configuration/supplier/list">Fournisseurs</router-link>
              </li>
            </ul>
          </b-collapse>
        </li>
        <!-- Caisses -->
        <li class="nav-item" v-if="hasPermission('voir_module_cash')">
          <span class="nav-link nav-link-toggle" @click="toggleSection('caisses')" role="button">
            <i class="mdi mdi-cash-register menu-icon text-white"></i>
            <span class="menu-title">Caisses</span>
            <i class="mdi menu-arrow" :class="openCaisses ? 'mdi-chevron-up' : 'mdi-chevron-down'"></i>
          </span>
          <b-collapse v-model="openCaisses" accordion="sidebar-config-accordion">
            <ul class="nav flex-column sub-menu">
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/payement/configuration">Signataires</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/caisse/list">Caisses</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/caisse/planning-caisse">Planning des caisses</router-link>
              </li>
            </ul>
          </b-collapse>
        </li>

        <!-- Utilisateurs -->
        <li class="nav-item" v-if="hasPermission('voir_module_user')">
          <span class="nav-link nav-link-toggle" @click="toggleSection('users')" role="button">
            <i class="mdi mdi-account-group menu-icon text-white"></i>
            <span class="menu-title">Utilisateurs</span>
            <i class="mdi menu-arrow" :class="openUsers ? 'mdi-chevron-up' : 'mdi-chevron-down'"></i>
          </span>
          <b-collapse v-model="openUsers" accordion="sidebar-config-accordion">
            <ul class="nav flex-column sub-menu">
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/user/list">Utilisateurs</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/user/role/list">Rôles</router-link>
              </li>
              <li class="nav-item">
                <router-link class="nav-link sub-nav-link" to="/user/role/permissions">Permissions</router-link>
              </li>
            </ul>
          </b-collapse>
        </li>

        <li class="nav-item" v-if="hasPermission('voir_module_assurance')">
          <router-link class="nav-link" to="/assurance/list" style="text-decoration: none">
            <i class="mdi mdi-shield-account menu-icon text-white"></i>
            <span class="menu-title">Assurance</span>
          </router-link>
        </li>
      </ul>
    </nav>
  </section>
</template>

<script>
export default {
  name: "sidebarConfiguration",
  data() {
    return {
      permission: JSON.parse(localStorage.getItem("permission")) || [],
      openTenant: false,
      openStocks: false,
      openCaisses: false,
      openUsers: false,
      openRapport: false,
    };
  },
  watch: {
    $route: {
      immediate: true,
      handler(to) {
        const path = to.path;
        this.openTenant = path.startsWith("/configuration/tenant");
        this.openStocks = path.startsWith("/configuration/stock") || path.startsWith("/configuration/type-product") || path.startsWith("/configuration/store") || path.startsWith("/configuration/category") || path.startsWith("/configuration/conditioning-unit") || path.startsWith("/configuration/sale-unit") || path.startsWith("/configuration/administration-route") || path.startsWith("/configuration/supplier");
        this.openCaisses = path.startsWith("/caisse") || path.startsWith("/payement");
        this.openUsers = path.startsWith("/user");
      },
    },
  },
  methods: {
    hasPermission(permission) {
      if (!this.permission || !Array.isArray(this.permission)) return false;
      const permissionLower = permission.toLowerCase();
      return this.permission.some(p => typeof p === "string" && p.toLowerCase() === permissionLower);
    },
    hasConfigAccess() {
      if (!this.permission || !Array.isArray(this.permission)) {
        return false;
      }

      const targetKeys = [
        "voir_module_configuration",
        "voir_module_paramètre",
        "voir_module_parametre",
        "configurer-systeme",
        "voir_module_configuration_paramétrage",
      ];

      const lowerPermissions = this.permission
        .filter((p) => typeof p === "string")
        .map((p) => p.toLowerCase());

      return targetKeys.some((key) => lowerPermissions.includes(key));
    },
    toggleSection(section) {
      const mapping = {
        tenant: "openTenant",
        stocks: "openStocks",
        caisses: "openCaisses",
        users: "openUsers",
      };
      const key = mapping[section];
      this[key] = !this[key];
    },
  },
  mounted() {
    const body = document.querySelector("body");
    document.querySelectorAll(".app-sidebar-configuration .sidebar .nav-item").forEach((el) => {
      el.addEventListener("mouseover", function () {
        if (body && body.classList.contains("sidebar-icon-only")) {
          el.classList.add("hover-open");
        }
      });
      el.addEventListener("mouseout", function () {
        if (body && body.classList.contains("sidebar-icon-only")) {
          el.classList.remove("hover-open");
        }
      });
    });
  },
};
</script>

<style scoped>
/* Styles unifiés basés sur le Sidebar Patient */
.app-sidebar-configuration .sidebar {
  background-color: #011c61; /* bleu nuit */
}

.app-sidebar-configuration .sidebar .nav {
  margin-top: 1rem;
  padding-left: 0;
  padding-right: 0;
  display: flex;
  flex-direction: column;
}

/* Uniquement le 1er niveau de nav-item */
.app-sidebar-configuration .sidebar .nav > .nav-item {
  margin-bottom: 0.25rem;
  border-bottom: none !important; /* suppression de la ligne blanche */
  position: relative;
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important; /* Empêche le centrage horizontal lié au global */
  width: 100%;
}

.app-sidebar-configuration .sidebar .nav > .nav-item .collapse,
.app-sidebar-configuration .sidebar .nav > .nav-item >>> .collapse {
  position: relative !important;
  z-index: auto !important;
  flex-shrink: 0;
  width: 100%;
}

.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link {
  color: #ffffff;
  padding: 0.65rem 1.1rem;
  padding-left: 0.75rem !important; /* texte plus proche du bord, sans bande blanche visible */
  border-radius: 4px;
  transition: background-color 0.2s ease, color 0.2s ease;
  text-decoration: none;
  font-family: "Montserrat";
  text-align: left !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  cursor: pointer;
  width: 100%;
}

.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link:hover,
.app-sidebar-configuration .sidebar .nav > .nav-item:hover > .nav-link {
  background-color: #022a8a !important; /* force le bleu, écrase le vert global */
  color: #ffffff !important;
}

/* État actif: même couleur que le hover pour la cohérence */
.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link.router-link-exact-active,
.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link.router-link-active {
  background-color: #12386c !important;
  color: #ffffff !important;
  font-weight: 600;
}

/* Accent sur les icônes au hover / actif (jaune au lieu de vert) */
.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link:hover .menu-icon,
.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link.router-link-exact-active .menu-icon,
.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link.router-link-active .menu-icon {
  color: #ffd166 !important;
}

.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link .menu-icon {
  margin-right: 10px;
  font-size: 20px;
  color: inherit;
}

.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link .menu-title {
  flex: 1;
  text-align: left;
}

.app-sidebar-configuration .sidebar .nav > .nav-item > .nav-link .menu-arrow {
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.8);
  margin-left: auto; /* push arrow to the right */
}

/* Sous-menus */
.app-sidebar-configuration .sidebar .sub-menu {
  list-style: none;
  padding-left: 0;
  margin: 0;
  background: rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  width: 100%;
}

.app-sidebar-configuration .sidebar .sub-menu .nav-item {
  border-bottom: none !important;
  margin-bottom: 0;
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  width: 100%;
}

.app-sidebar-configuration .sidebar .sub-menu .sub-nav-link {
  position: relative;
  padding: 0.5rem 1rem 0.5rem 2.8rem !important;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.9) !important;
  border-radius: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
  font-family: "Montserrat";
  text-align: left !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  text-decoration: none;
  width: 100%;
}

.app-sidebar-configuration .sidebar .sub-menu .sub-nav-link::before {
  content: "\2192"; /* flèche vers la droite */
  position: absolute;
  left: 1.2rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.8rem;
  opacity: 0.85;
}

.app-sidebar-configuration .sidebar .sub-menu .sub-nav-link:hover {
  background-color: #022a8a !important; /* Bleu opaque pour masquer tout vert hérité du template */
  color: #ffffff !important;
}

/* Flèche jaune claire au survol du sous-menu (comme icône principale) */
.app-sidebar-configuration .sidebar .sub-menu .sub-nav-link:hover::before,
.app-sidebar-configuration .sidebar .sub-menu .sub-nav-link.router-link-active::before,
.app-sidebar-configuration .sidebar .sub-menu .sub-nav-link.router-link-exact-active::before {
  color: #ffd166 !important;
}

.app-sidebar-configuration .sidebar .sub-menu .sub-nav-link.router-link-exact-active,
.app-sidebar-configuration .sidebar .sub-menu .sub-nav-link.router-link-active {
  background-color: #12386c !important;
  color: #ffffff !important;
  font-weight: 600;
}
</style>
