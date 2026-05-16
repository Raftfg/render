<template>
  <section class="app-sidebar app-sidebar-medical-services">
    <nav class="sidebar sidebar-offcanvas sidebar-medical-services" id="sidebar">
      <ul class="nav">

       <li class="nav-item ">
         <span class="nav-link" v-b-toggle="'urgences'">
          <i class="mdi mdi-hospital-box menu-icon text-white"></i>
          <span class="menu-title">Service des urgences</span>
          <i class="menu-arrow"></i>
        </span>

        <b-collapse accordion="sidebar-accordion" id="urgences">
          <ul class="nav flex-column sub-menu">
            <li class="nav-item">
              <router-link class="nav-link" to="/medical-services/service/urgences"
              >Patients en traitement</router-link
              >
            </li>


            <li class="nav-item">
              <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('urgence')" @keydown.enter.prevent="toActes('urgence')">
                Actes médicaux / prestations
                <span v-if="sideSpinner" class="spinner-border spinner-border-sm text-primary ml-1" style="font-size:5px" role="status" aria-hidden="true"></span>
              </span>
            </li>
        </ul>
      </b-collapse>
    </li>

    <li class="nav-item ">
      <span class="nav-link" v-b-toggle="'infirmerie'">
        <i class="mdi mdi-hospital-building menu-icon text-white"></i>
        <span class="menu-title">Service d'Infirmerie</span>
        <i class="menu-arrow"></i>
      </span>

      <b-collapse accordion="sidebar-accordion" id="infirmerie">
        <ul class="nav flex-column sub-menu">
          <li class="nav-item">
            <router-link class="nav-link" to="/medical-services/service/infirmerie"
            >Patients en traitement</router-link
            >
          </li>

          <li class="nav-item">
            <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('infirmerie')" @keydown.enter.prevent="toActes('infirmerie')">Actes médicaux / prestations</span>
          </li>
      </ul>
    </b-collapse>
  </li>

  <li class="nav-item ">
   <span class="nav-link" v-b-toggle="'maternite'">
    <i class="mdi mdi-baby-face-outline menu-icon text-white"></i>
    <span class="menu-title">Service de Maternité</span>
    <i class="menu-arrow"></i>
  </span>

  <b-collapse accordion="sidebar-accordion" id="maternite">
    <ul class="nav flex-column sub-menu">
      <li class="nav-item">
        <router-link class="nav-link" to="/medical-services/service/maternite"
        >Patients en traitement</router-link
        >
      </li>
      <li class="nav-item">
        <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('maternite')" @keydown.enter.prevent="toActes('maternite')">Actes médicaux / prestations</span>
      </li>
 </ul>
</b-collapse>
</li>




<li class="nav-item ">
 <span class="nav-link" v-b-toggle="'chirurgie'">
  <i class="mdi mdi-knife menu-icon text-white"></i>
  <span class="menu-title">Service de Chirurgie</span>
  <i class="menu-arrow"></i>
</span>

<b-collapse accordion="sidebar-accordion" id="chirurgie">
  <ul class="nav flex-column sub-menu">
    <li class="nav-item">
      <router-link class="nav-link" to="/medical-services/service/chirurgie"
      >Patients en traitement</router-link
      >
    </li>

    <li class="nav-item">
      <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('chirurgie')" @keydown.enter.prevent="toActes('chirurgie')">Actes médicaux / prestations</span>
    </li>
</ul>
</b-collapse>
</li>

<li class="nav-item ">
 <span class="nav-link" v-b-toggle="'laboratoire'">
  <i class="mdi mdi-test-tube menu-icon text-white"></i>
  <span class="menu-title">Service de Laboratoire</span>
  <i class="menu-arrow"></i>
</span>

<b-collapse accordion="sidebar-accordion" id="laboratoire">
  <ul class="nav flex-column sub-menu">
    <li class="nav-item">
      <router-link class="nav-link" to="/medical-services/service/laboratoire"
      > Demandes d'examens en attente </router-link>
    </li>

    <!--<li class="nav-item">
      <span @click="toActes('laboratoire')" class="nav-link" to="#"
      >Examens réalisés
    </span>
  </li>-->


  <li class="nav-item">
    <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('laboratoire')" @keydown.enter.prevent="toActes('laboratoire')">Actes médicaux / prestations</span>
  </li>
</ul>
</b-collapse>
</li>





<li class="nav-item ">
 <span class="nav-link" v-b-toggle="'imagerie'">
  <i class="mdi mdi-camera menu-icon text-white"></i>
  <span class="menu-title">Service d'Imagerie</span>
  <i class="menu-arrow"></i>
</span>

<b-collapse accordion="sidebar-accordion" id="imagerie">
  <ul class="nav flex-column sub-menu">
    <li class="nav-item">
      <router-link class="nav-link" to="/medical-services/service/imagerie"
      >Patients en traitement</router-link
      >
    </li>



    <li class="nav-item">
      <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('imagerie')" @keydown.enter.prevent="toActes('imagerie')">Actes médicaux / prestations</span>
    </li>
</ul>
</b-collapse>
</li>




<li class="nav-item ">
 <span class="nav-link" v-b-toggle="'consultation'">
  <i class="mdi mdi-stethoscope menu-icon text-white"></i>
  <span class="menu-title">Consultation Générale</span>
  <i class="menu-arrow"></i>
</span>

<b-collapse accordion="sidebar-accordion" id="consultation">
  <ul class="nav flex-column sub-menu">
    <li class="nav-item">
      <router-link class="nav-link" to="/medical-services/service/consultation"
      >Patients en traitement</router-link
      >
    </li>
    <li class="nav-item">
      <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('consultation')" @keydown.enter.prevent="toActes('consultation')">Actes médicaux / prestations</span>
    </li>
</ul>
</b-collapse>
</li>

<li class="nav-item ">
 <span class="nav-link" v-b-toggle="'pediatrie'">
  <i class="mdi mdi-baby menu-icon text-white"></i>
  <span class="menu-title">Service de Pédiatrie</span>
  <i class="menu-arrow"></i>
</span>
</li>

<b-collapse accordion="sidebar-accordion" id="pediatrie">
  <ul class="nav flex-column sub-menu">
    <li class="nav-item">
      <router-link class="nav-link" to="/medical-services/service/pediatrie"
      >Patients en traitement</router-link
      >
    </li>



    <li class="nav-item">
      <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('pediatrie')" @keydown.enter.prevent="toActes('pediatrie')">Actes médicaux / prestations</span>
    </li>


</ul>
</b-collapse>
    <li class="nav-item ">
     <span class="nav-link" v-b-toggle="'bloc-operatoire'">
      <i class="mdi mdi-hospital-building menu-icon text-white"></i>
      <span class="menu-title">Bloc Opératoire</span>
      <i class="menu-arrow"></i>
    </span>

    <b-collapse accordion="sidebar-accordion" id="bloc-operatoire">
      <ul class="nav flex-column sub-menu">
        <li class="nav-item">
          <router-link class="nav-link" to="/medical-services/service/bloc-operatoire"
          >Patients en traitement</router-link
          >
        </li>
        <li class="nav-item">
          <span role="button" tabindex="0" class="nav-link nav-link-action" @click="toActes('bloc-operatoire')" @keydown.enter.prevent="toActes('bloc-operatoire')">Actes médicaux / prestations</span>
        </li>
      </ul>
    </b-collapse>
    </li>

        <QuickModulesSidebar />
      </ul>
    </nav>
  </section>
</template>

<script>

import Axios from "@/_services/caller.services";
import { medicalServices_services } from "@/_services/medicalServices_services";
import QuickModulesSidebar from "@/layout/partials/QuickModulesSidebar.vue";


export default {
  name: "serviceSidebar",
  components: {
    QuickModulesSidebar
  },
  data() {
    return {

      selectedDepartment :1 ,
      services: [],
      sideSpinner:false,

      collapses: [
        { show: false }, { show: false }, { show: false }
        ],
    };
  },
  methods: {
    toActes(code) {
      console.log('toActes called with code:', code);
      this.sideSpinner = true;
      medicalServices_services.getServiceByCode(code).then((res) => {
        console.log('API response:', res);
        const service = res.data.data;
        console.log('Service found:', service);
        this.sideSpinner = false;
        if (!service || !service.id) {
          console.error('Service ID is missing from the response. Service code:', code);
          if (this.$toast) {
            this.$toast.warning(`Service "${code}" non trouvé. Vérifiez que le service existe dans la base de données.`);
          }
          return;
        }
        console.log('Navigating to:', "/actes-medicaux/create-list/" + service.id);
        this.$router.push("/actes-medicaux/create-list/" + service.id);
      }).catch((error) => {
        console.error('Error fetching service by code:', code, error);
        this.sideSpinner = false;
        if (this.$toast) {
          this.$toast.error('Erreur lors de la récupération du service. Vérifiez votre connexion.');
        }
      });
    },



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
      const sidebar = document.querySelector("#sidebar");
      if (sidebar) {
        sidebar.classList.remove("active");
      }
    },
  },
};
</script>

<style>
/* Sidebar Medical Services : disposition type configuration, pas de scroll horizontal */

.app-sidebar-medical-services {
  overflow-x: hidden;
  min-width: 0;
}

.app-sidebar-medical-services .sidebar-medical-services {
  overflow-x: hidden;
  min-width: 0;
}

.app-sidebar-medical-services .sidebar-medical-services .nav {
  margin-top: 0.5rem;
  padding-left: 0;
  padding-right: 0;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
  min-width: 0;
  flex-wrap: nowrap;
}

.app-sidebar-medical-services .sidebar-medical-services .nav > .nav-item {
  margin-bottom: 0;
  border-bottom: 1px solid rgba(1, 28, 97, 0.4) !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  width: 100%;
  min-width: 0;
}

.app-sidebar-medical-services .sidebar-medical-services .nav > .nav-item .collapse,
.app-sidebar-medical-services .sidebar-medical-services .nav > .nav-item .collapsing {
  width: 100% !important;
  min-width: 0;
  overflow-x: hidden;
}

.app-sidebar-medical-services .sidebar-medical-services .nav > .nav-item > .nav-link {
  font-family: "Montserrat";
  text-align: left !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  padding: 0.65rem 0.75rem !important;
  white-space: normal !important;
  word-wrap: break-word;
  overflow-wrap: break-word;
  min-width: 0;
  flex: 1 1 auto;
  border-bottom: none !important;
}

.app-sidebar-medical-services .sidebar-medical-services .nav > .nav-item > .nav-link .menu-title {
  flex: 1;
  min-width: 0;
  white-space: normal !important;
  word-wrap: break-word;
  overflow-wrap: break-word;
  font-size: 0.9rem;
  line-height: 1.3;
}

.app-sidebar-medical-services .sidebar-medical-services .nav > .nav-item > .nav-link .menu-arrow {
  flex-shrink: 0;
  margin-left: 0.25rem;
}

.app-sidebar-medical-services .sidebar-medical-services .nav > .nav-item > .nav-link .menu-icon {
  margin-right: 8px;
  font-size: 1.1rem;
  flex-shrink: 0;
}

/* Sous-menus : disposition sans débordement */
.app-sidebar-medical-services .sidebar-medical-services .sub-menu {
  list-style: none;
  padding-left: 0;
  margin: 0;
  background: rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  overflow-x: hidden;
}

.app-sidebar-medical-services .sidebar-medical-services .sub-menu .nav-item {
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  width: 100%;
  min-width: 0;
  border: none !important;
  border-top: none !important;
  border-bottom: none !important;
}

.app-sidebar-medical-services .sidebar-medical-services .sub-menu .nav-link {
  padding: 0.5rem 0.75rem 0.5rem 1.75rem !important;
  font-size: 0.8rem;
  white-space: normal !important;
  word-wrap: break-word;
  overflow-wrap: break-word;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
  font-family: "Montserrat";
  text-align: left !important;
  display: flex !important;
  align-items: center !important;
  line-height: 1.3;
  border: none !important;
  border-top: none !important;
  border-bottom: none !important;
  box-shadow: none !important;
}

/* Un seul trait entre sous-menus : pseudo-élément pour éviter tout double trait (global + local) */
.app-sidebar-medical-services .sidebar-medical-services .sub-menu .nav-item + .nav-item {
  border: none !important;
  border-top: none !important;
  position: relative;
}
.app-sidebar-medical-services .sidebar-medical-services .sub-menu .nav-item + .nav-item::before {
  content: "";
  display: block;
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.12);
  pointer-events: none;
}
.app-sidebar-medical-services .sidebar-medical-services .sub-menu .nav-item + .nav-item .nav-link {
  border: none !important;
}

.app-sidebar-medical-services .sidebar-medical-services .nav-item:hover > .nav-link,
.app-sidebar-medical-services .sidebar-medical-services .nav-item > .nav-link:hover,
.app-sidebar-medical-services .sidebar-medical-services .nav-item > .nav-link:focus {
  background-color: #011c61 !important;
  outline: 0;
  box-shadow: none;
  color: white !important;
}

.app-sidebar-medical-services .sidebar-medical-services .sub-menu .nav-link:hover,
.app-sidebar-medical-services .sidebar-medical-services .sub-menu .nav-link:focus {
  background-color: rgba(1, 28, 97, 0.35) !important;
  color: white !important;
}

.app-sidebar-medical-services .sidebar-medical-services .sub-menu .nav-link.active {
  background-color: #011c61 !important;
  color: white !important;
}

.app-sidebar-medical-services .sidebar-medical-services .nav-link-action {
  cursor: pointer;
  user-select: none;
}

.app-sidebar-medical-services .sidebar-medical-services .nav-link-action:focus {
  outline: 1px solid rgba(255, 255, 255, 0.5);
  outline-offset: 2px;
}

.app-sidebar-medical-services .nav-link.active {
  background-color: rgba(255, 255, 255, 0.1) !important;
  border-left: 3px solid #fff;
}

.special-style-icon {
  color: white !important;
}
</style>
