<template>
  <section class="app-sidebar">
    <nav class="sidebar sidebar-offcanvas" id="sidebar">
      <ul class="nav">
        <li class="nav-item">
          <router-link
            class="nav-link"
            to="/movments/list"
            style="text-decoration: none"
            active-class="active"
          >
            <i class="mdi mdi-hospital-building menu-icon text-white"></i>
            <span class="menu-title">Venues en cours</span>
          </router-link>
        </li>

        <li class="nav-item">
          <router-link
            class="nav-link"
            to="/movments/all"
            style="text-decoration: none"
            active-class="active"
          >
            <i class="mdi mdi-history menu-icon text-white"></i>
            <span class="menu-title">Toutes les venues</span>
          </router-link>
        </li>
        
        <li class="nav-item">
          <router-link
            class="nav-link"
            to="/movments/create"
            style="text-decoration: none"
            active-class="active"
          >
            <i class="mdi mdi-plus-circle menu-icon text-white"></i>
            <span class="menu-title">Nouvelle venue</span>
          </router-link>
        </li>
        <QuickModulesSidebar />
      </ul>
    </nav>
  </section>
</template>

<script>
import QuickModulesSidebar from "@/layout/partials/QuickModulesSidebar.vue";

export default {
  name: "sidebar",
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
      const sidebar = document.querySelector("#sidebar");
      if (sidebar) sidebar.classList.toggle("active");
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
  font-family: "Montserrat";
  text-align: left !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
}

.menu-icon {
  margin-right: 10px;
  font-size: 20px;
}

/* Styles spécifiques au sidebar movment pour une apparence uniforme avec patient */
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

/* Hover: bleu légèrement plus clair, sans vert */
.app-sidebar .sidebar .nav .nav-item .nav-link:hover,
.app-sidebar .sidebar .nav .nav-item:hover > .nav-link {
  background-color: #022a8a !important;
  color: #ffffff !important;
}

/* État actif: même couleur que le hover pour la cohérence, sans vert */
.app-sidebar .sidebar .nav .nav-item .nav-link.active,
.app-sidebar .sidebar .nav .nav-item.active > .nav-link,
.app-sidebar .sidebar .nav .nav-item .nav-link.router-link-exact-active,
.app-sidebar .sidebar .nav .nav-item .nav-link.router-link-active {
  background-color: #12386c !important;
  color: #ffffff !important;
  font-weight: 600;
  border-left: 3px solid #011c61 !important; /* remplace tout éventuel vert global */
}

/* Accent sur les icônes au hover / actif (jaune) */
.app-sidebar .sidebar .nav .nav-item .nav-link:hover .menu-icon,
.app-sidebar .sidebar .nav .nav-item .nav-link.active .menu-icon,
.app-sidebar .sidebar .nav .nav-item.active > .nav-link .menu-icon,
.app-sidebar .sidebar .nav .nav-item .nav-link.router-link-exact-active .menu-icon,
.app-sidebar .sidebar .nav .nav-item .nav-link.router-link-active .menu-icon {
  color: #ffd166;
}
</style>
