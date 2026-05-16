<template>
  <li class="nav-item quick-modules-section" style="display: block !important; border-top: 1px solid rgba(255, 255, 255, 0.1); margin-top: 10px;">
    <span class="nav-link" @click="isOpen = !isOpen" style="cursor: pointer;">
      <i class="mdi mdi-grid menu-icon special-style-icon text-white mr-2"></i>
      <span class="menu-title font-weight-bold">Aller aux Modules</span>
      <i class="menu-arrow ml-auto"></i>
    </span>

    <b-collapse v-model="isOpen" accordion="sidebar-accordion" id="quick-modules-collapse">
      <ul class="nav flex-column sub-menu" style="list-style: none; padding-left: 0; background: rgba(0, 0, 0, 0.1);">
        <template v-for="module in allowedModules">
          <li :key="module.name" class="nav-item" style="border: none !important; width: 100%; display: block !important;">
            <router-link class="nav-link" :to="module.to" 
              style="text-decoration: none; border: none !important; width: 100%; display: flex; align-items: center; white-space: normal; padding: 0.7rem 1.5rem; font-size: 14px; color: rgba(255, 255, 255, 0.8);">
              <i :class="['mdi', module.icon, 'mr-2']" style="font-size: 18px; width: 25px; text-align: center;"></i> 
              {{ module.name }}
            </router-link>
          </li>
        </template>
      </ul>
    </b-collapse>
  </li>
</template>

<script>
export default {
  name: "QuickModulesSidebar",
  data() {
    return {
      isOpen: false,
      permissions: JSON.parse(localStorage.getItem("permission")) || [],
      modules: [
        { name: "Accueil", to: "/home", icon: "mdi-home", permission: null },
        { name: "Patients", to: "/patients/list", icon: "mdi-account-group", permission: "voir_module_patient" },
        { name: "Admissions", to: "/movments/list", icon: "mdi-walk", permission: "voir_module_movment" },
        { name: "Services Médicaux", to: "/medical-services/service/urgences", icon: "mdi-hospital-marker", permission: "voir_module_medicalservices" },
        { name: "Facturations", to: "/service/facturation", icon: "mdi-receipt", permission: "voir_module_payment" },
        { name: "Pharmacie", to: "/pharmacy/sale", icon: "mdi-pill", permission: "voir_module_pharmacie" },
        { name: "Caisse", to: "/caisse/payement", icon: "mdi-cash-register", permission: "voir_module_cash" },
        { name: "Hospitalisations", to: "/hospitalization/bed/list", icon: "mdi-bed-empty", permission: "voir_module_hospitalisation" },
        { name: "Stocks", to: "/medicaments/list", icon: "mdi-package-variant-closed", permission: "voir_module_stock" },
        { name: "Rendez-vous", to: "/rendezvous/planning", icon: "mdi-calendar-clock", permission: "voir_module_rendezvous" },
        { name: "Assurances", to: "/priseencharge/list", icon: "mdi-shield-check", permission: "voir_module_assurance" },
        { name: "Rapports", to: "/rapport_statistique/list", icon: "mdi-chart-bar", permission: "voir_module_rapport" },
        { name: "Configuration", to: "/configuration", icon: "mdi-settings", permission: "voir_module_configuration" },
      ]
    };
  },
  computed: {
    allowedModules() {
      return this.modules.filter(m => {
        if (!m.permission) return true;
        return this.hasPermission(m.permission);
      });
    }
  },
  methods: {
    hasPermission(permission) {
      if (!this.permissions) return false;
      const permissionLower = permission.toLowerCase();
      return this.permissions.some(p => p.toLowerCase() === permissionLower);
    }
  }
};
</script>

<style scoped>
.quick-modules-section .nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
}
.sub-menu .nav-link:hover {
  background-color: rgba(255, 255, 255, 0.2) !important;
  color: #fff !important;
  padding-left: 2rem !important;
  transition: all 0.3s ease;
}
.special-style-icon {
  color: white !important;
}
</style>
