<template>
  <section class="app-sidebar">
    <nav class="sidebar sidebar-offcanvas" id="sidebar">
      <ul class="nav">

        <li class="nav-item">
          <router-link class="nav-link" to="/pharmacy/sale" style="text-decoration: none">
            <span class="menu-title">Paiement </span>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link class="nav-link" to="/caisse/bills/list" style="text-decoration: none">
            <span class="menu-title">Factures de caisse </span>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link class="nav-link" to="/caisse/state" style="text-decoration: none">
            <span class="menu-title">Etat de caisse </span>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link class="nav-link" to="/destock/create" style="text-decoration: none">
            <span class="menu-title"> Déstokage de produit </span>
          </router-link>
        </li>
        <li class="nav-item">
          <router-link class="nav-link" to="/destock/list" style="text-decoration: none">
            <span class="menu-title">Produits déstockés </span>
          </router-link>
        </li>
        <QuickModulesSidebar />
      </ul>
    </nav>
  </section>
</template>

<script>
import { LoginService, setLoggedIn } from "@/_services";
import QuickModulesSidebar from "@/layout/partials/QuickModulesSidebar.vue";

export default {
  name: "sidebarStock",
  components: {
    QuickModulesSidebar
  },
  data() {
    return {
      collapses: [{ show: false }, { show: false }, { show: false }],
    };
  },
  methods: {
    collapseAll() {
      var exp_elm = document.getElementsByClassName("show");
      if (exp_elm.length > 0) {
        var elm_id = exp_elm[0].id;
        this.$root.$emit("bv::toggle::collapse", elm_id);
      }
    },
    logout() {
      LoginService.logout();
    },
  },
  mounted() {
    const body = document.querySelector("body");
    // add class 'hover-open' to sidebar navitem while hover in sidebar-icon-only menu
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
  },
  watch: {
    $route() {
      document.querySelector("#sidebar").classList.toggle("active");
    },
  },
};
</script>

<style>
.special-style-icon {
  color: white !important;
}

.nav-item,
.nav-link {
  /* font-weight: bold; */
  /* font-size: 18px !important;  */
  font-family: "Montserrat";
}

.ok {
  font-weight: bold !important;
  color: black !important;
}
</style>
