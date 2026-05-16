<template>
  <section class="container-scroller">
    <!-- Section: Patients -->
    <section v-if="hasPermission('voir_module_patient')">
      <PatientStat></PatientStat>
    </section>
    <!-- Section: Facturation -->
    <section v-if="hasPermission('voir_module_cash') || hasPermission('voir_module_payment')">
      <FacturationStat></FacturationStat>
    </section>

    <!-- Section: Stock -->
    <section v-if="hasPermission('voir_module_stock')">
      <StockStat></StockStat>
    </section>

 <!-- Pharmacie Stock -->
    <section v-if="hasPermission('voir_module_pharmacie')">
  <PharmacieStat></PharmacieStat>
  </section>

</section>
</template>
<script>
import $ from "jquery";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.js";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.min.js";

///Stat comoements

import PatientStat from "./_patient_stat.vue";
import FacturationStat from "./_facturation_stat.vue";
import StockStat from "./_stock_stat.vue";
import PharmacieStat from "./_pharmacie_stat.vue";


export default {
  name: "Dashbord",
  components :{ PatientStat , FacturationStat, StockStat, PharmacieStat},
  data() {
    return {
      permission: JSON.parse(localStorage.getItem("permission")) || [],
      // Add more counts as needed
    };
  },
  mounted() {
  },
  methods: {
    hasPermission(permission) {
      if (!this.permission || !Array.isArray(this.permission)) return false;
      const permissionLower = permission.toLowerCase();
      return this.permission.some(p => typeof p === "string" && p.toLowerCase() === permissionLower);
    },
  },
};
</script>
