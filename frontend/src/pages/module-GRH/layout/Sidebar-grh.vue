<template>
  <section class="app-sidebar">
    <nav class="sidebar sidebar-offcanvas" id="sidebar">
      <ul class="nav">
        <!-- <li class="nav-item font-weight-500" v-on:click="collapseAll">
          <router-link class="nav-link" to="'#'">
            <span class="menu-title">Tableau de board</span>

            <i class="mdi mdi-home menu-icon text-white"></i>
          </router-link>
        </li> -->
        <!-- <li class="nav-item">
          <span class="nav-link" v-b-toggle="'ui-basic'">
            <span class="menu-title">Gestion du personnel</span>

            <i class="menu-arrow"></i>
          </span>

          <b-collapse accordion="sidebar-accordion" id="ui-basic">
            <ul class="nav flex-column sub-menu">
              <li class="nav-item">
                <router-link class="nav-link" to="/grh/list"
                  >Employers
                </router-link>
              </li>

              <li class="nav-item">
              <router-link class="nav-link" to="/grh/disciplinary">
                Discipline (Sanctions)
              </router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/grh/payroll">
                Paie & Salaires
              </router-link>
            </li>
          </ul>
        </div>
      </li> -->
        <li class="nav-item">
          <router-link class="nav-link" to="/grh/list" style="text-decoration: none">
            <i class="mdi mdi-account-group menu-icon text-white"></i>
            <span class="menu-title">Gestion du personnel</span>
          </router-link>
        </li>
        <!-- 123 <li class="nav-item">
          <router-link class="nav-link" to="/contrat/list" style="text-decoration: none">
            <i class="mdi mdi-file-document-box menu-icon text-white"></i>
            <span class="menu-title">Gestion des contrats</span>
          </router-link>
        </li> -->
        <li class="nav-item">
          <router-link class="nav-link" to="/grh/plannings" style="text-decoration: none">
            <i class="mdi mdi-calendar-clock menu-icon text-white"></i>
            <span class="menu-title">Plannings de travail</span>
          </router-link>
        </li>
        <li class="nav-item">
          <router-link class="nav-link" to="/grh/vacations" style="text-decoration: none">
            <i class="mdi mdi-beach menu-icon text-white"></i>
            <span class="menu-title">Congés et absences</span>
          </router-link>
        </li>
        <li class="nav-item">
          <router-link class="nav-link" to="/grh/formations" style="text-decoration: none">
            <i class="mdi mdi-school menu-icon text-white"></i>
            <span class="menu-title">Formations</span>
          </router-link>
        </li>
        <li class="nav-item">
          <router-link class="nav-link" to="/grh/performance" style="text-decoration: none">
            <i class="mdi mdi-chart-line menu-icon text-white"></i>
            <span class="menu-title">Performances</span>
          </router-link>
        </li>
        <li class="nav-item">
          <router-link class="nav-link" to="/grh/disciplinary" style="text-decoration: none">
            <i class="mdi mdi-alert-octagon menu-icon text-white"></i>
            <span class="menu-title">Discipline (Sanctions)</span>
          </router-link>
        </li>
        <li class="nav-item">
          <router-link class="nav-link" to="/grh/payroll" style="text-decoration: none">
            <i class="mdi mdi-cash-multiple menu-icon text-white"></i>
            <span class="menu-title">Paie & Salaires</span>
          </router-link>
        </li>
        <!-- <li class="nav-item"> 
          <router-link class="nav-link" to="/contrat/list" style="text-decoration: none">
            <span class="menu-title"> Gestion des contrats </span>
          </router-link>
        </li>     -->
        <!-- <li class="nav-item">
          <span class="nav-link" v-b-toggle="'ui-basic'">
            <span class="menu-title">Paramètrage</span>

            <i class="menu-arrow"></i>
          </span>

          <b-collapse accordion="sidebar-accordion" id="ui-basic">
            <ul class="nav flex-column sub-menu">
              <li class="nav-item">
                <router-link class="nav-link" to="'#'"
                  >Configuration PIM
                </router-link>
              </li>

              <li class="nav-item">
                <router-link class="nav-link" to="'#'"
                  >Configuration congés
                </router-link>
              </li>
            </ul>
          </b-collapse>
        </li> -->

        <!-- <li class="nav-item">
          <router-link class="nav-link" to="'#'" style="text-decoration: none">
            <span class="menu-title">Gestion des congés</span>
          </router-link>
        </li>
        <li class="nav-item">
          <router-link class="nav-link" to="'#'" style="text-decoration: none">
            <span class="menu-title"> Performance </span>
          </router-link>
        </li> -->

        <!-- <li class="sidebar-actions">
          <span class="nav-link" v-on:click="logout">
            <button
              class="btn btn-block pt-3 mx-auto text-center"
              style="background-color: #eadb9a"
            >
              <i class="mdi mdi-power ok"></i>
              <span style="color: rgb(12, 1, 1) !important; font-weight: bold"
                >Déconnexion</span
              >
            </button>
          </span>
        </li> -->
        <QuickModulesSidebar />
      </ul>
    </nav>
  </section>
</template>

<script>
import { LoginService, setLoggedIn } from "@/_services";
import QuickModulesSidebar from "@/layout/partials/QuickModulesSidebar.vue";

export default {
  name: "sidebarGRH",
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
/* .bien{
  filter: brightness(100%);
  } */

.special-style-icon {
  color: white !important;
}

.nav-item,
.nav-link {
  font-family: "Montserrat";
  text-align: left !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
}

.menu-icon {
  margin-right: 10px;
}

.ok {
  font-weight: bold !important;
  color: black !important;
}
</style>
