<template>
  <section class="app-sidebar">
    <nav class="sidebar sidebar-offcanvas" id="sidebar">
      <ul class="nav">
        <li class="nav-item">
          <router-link class="nav-link" to="/patients/list" style="text-decoration: none">
            <i class="mdi mdi-account-group menu-icon text-white"></i>
            <span class="menu-title">Liste des patients</span>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link class="nav-link" to="/patients/dme-index" style="text-decoration: none">
            <i class="mdi mdi-folder-account menu-icon text-white"></i>
            <span class="menu-title">Dossier médical</span>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link class="nav-link" to="/movments/list" style="text-decoration: none">
            <i class="mdi mdi-hospital-building menu-icon text-white"></i>
            <span class="menu-title">Admissions</span>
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
  name: "sidebarPatient",
  components: {
    QuickModulesSidebar
  },
  data() {
    return {
      user: null,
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

  },
  mounted() {
    // Récupération de l'utilisateur
    try {
      this.user = JSON.parse(localStorage.getItem("user"));
    } catch (e) {
      console.error("Erreur lors du parsing de l'utilisateur dans Sidebar:", e);
    }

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
    // Affiche les données de l'utilisateur dans la console
    console.log("Données de l'utilisateur : ", this.user);
  },
  watch: {
    // Plus de toggle manuel de la classe "active" sur le sidebar pour éviter
    // les comportements visuels inattendus lors des changements de route.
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

/* .nav-item,
.nav-link {
  font-family: "Montserrat";
  text-align: left !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
} */

/* .menu-icon {
  margin-right: 10px;
} */

.menu-icon {
  margin-right: 10px;
  margin-left: 0 !important;
}
 
.menu-title {
  margin-left: 0 !important;
  text-align: left !important;
}

/* Styles spécifiques au sidebar patient pour une apparence uniforme */
.app-sidebar .sidebar {
  background-color: #011c61; /* bleu nuit */
}

.app-sidebar .sidebar .nav {
  margin-top: 1rem;
  padding-left: 0;  /* supprime le petit retrait clair à gauche */
  padding-right: 0;
}

.app-sidebar .sidebar .nav .nav-item {
  margin-bottom: 0.25rem;
  border-bottom: 1px solid #ffffff !important; /* séparation blanche sur toute la largeur */
}

.app-sidebar .sidebar .nav .nav-item .nav-link {
  color: #ffffff;
  padding: 0.65rem 1.1rem;
  padding-left: 0.75rem; /* texte plus proche du bord, sans bande blanche visible */
  border-radius: 4px;
  transition: background-color 0.2s ease, color 0.2s ease;
  text-decoration: none;
}

/* Hover: bleu légèrement plus clair compatible avec #011c61, sans vert */
.app-sidebar .sidebar .nav .nav-item .nav-link:hover,
.app-sidebar .sidebar .nav .nav-item:hover > .nav-link {
  background-color: #022a8a !important; /* force le bleu, écrase le vert global, même quand le li est survolé */
  color: #ffffff !important;
}

/* État actif: même couleur que le hover pour la cohérence */
.app-sidebar .sidebar .nav .nav-item .nav-link.router-link-exact-active,
.app-sidebar .sidebar .nav .nav-item .nav-link.router-link-active {
  background-color: #12386c;
  color: #ffffff;
  font-weight: 600;
}

/* Accent sur les icônes au hover / actif (jaune au lieu de vert) */
.app-sidebar .sidebar .nav .nav-item .nav-link:hover .menu-icon,
.app-sidebar .sidebar .nav .nav-item .nav-link.router-link-exact-active .menu-icon,
.app-sidebar .sidebar .nav .nav-item .nav-link.router-link-active .menu-icon {
  color: #ffd166;
}
</style>
