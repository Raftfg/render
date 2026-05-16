<template>
  <section class="app-sidebar">
    <nav class="sidebar sidebar-offcanvas" id="sidebar">
      <ul class="nav">
        <!-- <li class="nav-item nav-profile">
          <a href="javascript:void(0);" class="nav-link">
            <div
              class="navbar-brand brand-logo text-center navbar-brand-wrapper d-flex align-items-top justify-content-center"
            >
              <img src="@/assets/images/medkey4.png" alt="profile" style="width: 100%; height: 100%" />
              
            </div>
          </a>
        </li> -->

        <!-- <li class="nav-item font-weight-500" v-on:click="collapseAll">
          <router-link class="nav-link" to="/dashboard">
            <span class="menu-title">Tableau de board</span>

            <i class="mdi mdi-home menu-icon text-white"></i>
          </router-link>
        </li> -->
        <!-- 
        <i class="mdi menu-icon special-style-icon"
          ><img
            src="@/assets/images/dashboard.png"
            alt="patient"
            style="width: 1rem; height: 1rem"
          />
        </i> -->


        <!-- <li class="nav-item">
          <router-link
            class="nav-link"
            to="/profile/list"
            style="text-decoration: none"
            active-class="router-link-active"
          >
            <span class="menu-title">Profil</span>
          </router-link>
        </li> -->

        <li v-if="!$route.path.startsWith('/profile')" class="nav-item" style="border: none !important;">
          <router-link
            class="nav-link"
            to="/priseencharge/list"
            style="text-decoration: none; border: none !important;"
            active-class="router-link-active"
          >
            <span class="menu-title"> Pack patient </span>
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
  name: "sidebar",
  components: {
    QuickModulesSidebar,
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
      if (window.innerWidth < 992) {
        const sidebar = document.querySelector("#sidebar");
        if (sidebar && sidebar.classList.contains("active")) {
          sidebar.classList.remove("active");
          const overlay = document.querySelector(".sidebar-overlay");
          if (overlay) {
            overlay.style.opacity = "0";
            overlay.style.pointerEvents = "none";
            setTimeout(() => overlay.remove(), 250);
          }
        }
      }
    },
  },
};
</script>

<style scoped>
.sidebar, .nav, .nav-item, .nav-link {
  border: none !important;
  border-bottom: none !important;
  border-top: none !important;
  box-shadow: none !important;
}

.special-style-icon {
  color: white !important;
}

.nav-item,
.nav-link {
  font-family: "Montserrat";
}
</style>

