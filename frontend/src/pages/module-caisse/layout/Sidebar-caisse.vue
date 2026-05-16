<template>
  <section class="app-sidebar">
    <nav class="sidebar sidebar-offcanvas" id="sidebar">
      <ul class="nav">

        <li class="nav-item">
          <router-link class="nav-link" to="/caisse/payement" style="text-decoration: none">
            <span class="menu-title">Paiement </span>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link class="nav-link" to="/caisse/bills" style="text-decoration: none">
            <span class="menu-title">Factures de caisse</span>
          </router-link>
        </li>

        <li class="nav-item">

          <router-link class="nav-link" to="/caisse/create" style="text-decoration: none">
            <span class="menu-title">Etat de caisse </span>

          </router-link>
        </li>

<!-- 
        <li class="nav-item">

          <router-link class="nav-link" to="/caisse/panning-caisse" style="text-decoration: none">
            <span class="menu-title">Planning des caisses </span>

          </router-link>
        </li> -->

        <!-- <li class="nav-item">
          <router-link class="nav-link" to="/caisse/affect-cashier" style="text-decoration: none">
            <span class="menu-title">Affecter caissier </span>
          </router-link>
        </li> -->

        <li class="nav-item">
          <router-link class="nav-link" to="/caisse/caisse" style="text-decoration: none">
            <span class="menu-title"> Historiques de caisse </span>

          </router-link>
        </li>


        <!-- <li class="nav-item">
          <router-link class="nav-link" to="/caisse/rapport" style="text-decoration: none">
            <span class="menu-title">Rapports </span>
          </router-link>
        </li> -->


        <QuickModulesSidebar />
        <!-- 
        <li class="nav-item">

          <router-link class="nav-link" to="/payement/configuration" style="text-decoration: none">
            <span class="menu-title">Autres Opérations </span>

          </router-link>
        </li> -->

        <br>
        <!-- <li class="sidebar-actions mt-5">
          <span class="nav-link" v-on:click="logout">
            <button class="btn btn-block pt-3 mx-auto text-center" style="background-color: #eadb9a">
              <i class="mdi mdi-power ok"></i>
              <span style="color: rgb(12, 1, 1) !important; font-weight: bold">Déconnexion</span>
            </button>
          </span>
        </li> -->
      </ul>
    </nav>
  </section>
</template>

<script>
import { LoginService, setLoggedIn } from "@/_services";
import QuickModulesSidebar from "@/layout/partials/QuickModulesSidebar.vue";

export default {
  name: "sidebarCaisse",
  components: {
    QuickModulesSidebar,
  },
  data() {
    return {
      // user: JSON.parse(localStorage.getItem("user")),
      // permission: JSON.parse(localStorage.getItem("permission")),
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
.separator {
  width: 100%;
  border: none;
  border-top: 1px solid #767676;
  /* Exemple : ligne horizontale grise */
  margin: 6px 0;
  /* Espacement au-dessus et en dessous de la ligne */
}

/* .bien{
  filter: brightness(100%);
  } */

.special-style-icon {
  color: white !important;
}

.nav-item,
.nav-link {
  /* font-weight: bold; */
  /* font-size: 18px !important;  */
  font-family: "Montserrat";
}

/* Force the nav-item containing a collapse to stack vertically */
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.ok {
  font-weight: bold !important;
  color: black !important;
}
</style>
