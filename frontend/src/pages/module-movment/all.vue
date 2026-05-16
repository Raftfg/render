<template>
  <section class="container-scroller movments-list-page">
   <div class="row">
    <div class="col-lg-12 grid-margin">
      <!-- En-tête harmonisé avec le module patient -->
      <h3
        v-once
        class="movments-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3"
      >
        <div class="movments-list-title-main">
          <span class="movments-list-title-icon" aria-hidden="true">
            <i class="mdi mdi-history"></i>
          </span>
          <div class="movments-list-title-text">
            <span class="movments-list-title-label">
              Toutes les venues
            </span>
            <span class="movments-list-title-subtitle">
              Consultez l’historique complet des séjours des patients.
            </span>
          </div>
        </div>
      </h3>
    <div class="card movments-card-shell">

      <div class="card-body movments-card-body">
        <div class="input-group input-group-sm mb-3 w-100 movments-search-wrap">
          <router-link to="/movments/create">
            <button class="btn btn-primary btn-sm" type="button">Nouvelle venue</button> </router-link>
            &nbsp;&nbsp;
            <input v-on:keyup="page = 1; fetchLastMovement()" type="text" v-model="q" class="form-control rounded-pill py-3" placeholder="Rechercher une venue ..."
            aria-label="">

            <select style="width:100px; height:35px !important ; border-radius:20px !important ;" class="" v-model="pageSize" @change="handlePageSizeChange($event)">
              <option v-for="size in pageSizes" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
          </div>


          <div class="table-responsive" style="min-height:200px" >
            <table
            id="order-listing"
            ref="myTable"
            class="table table-bordered table-hover"
            >
            <thead>
              <tr style="background-color: rgb(216, 218, 216)">
                <th>#</th>
                <!--<th>IEP</th>-->
                <th>IPP</th>
                <th>Patient</th>
                <th>Service</th>
                <th>Téléphone</th>
                <th>Arrivée le</th>
                <th>Sortie le</th>
                <th class="text-center action-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(movment, index) in movments" :key="movment.id"
                :style="movment.releasedate != null ? { 'background-color': '#f4f4f4', 'color': '#888' } : { 'background-color': 'white' }"
               >
              <td>{{ index + 1 }}</td>
              <td>{{ movment.ipp }}</td>
              <td :class="{ 'font-weight-bold': movment.releasedate == null }">
                {{ movment.lastname }} {{ movment.firstname }}
              </td>
              <td> {{ movment.services_name }}</td>
              <td>{{ movment.phone }}</td>
              <td> {{ movment.human_arrival_date }} </td>
              <td> 
                <span v-if="movment.releasedate" class="badge badge-secondary shadow-sm">
                  <i class="mdi mdi-calendar-check mr-1"></i>
                  {{ movment.human_release_date }}
                </span>
                <span v-else class="text-primary font-italic">En cours...</span>
              </td>

              <td class="movments-action-cell text-center">
                <div class="btn-group btn-group-sm" role="group" >
                  <button id="btnGroupDrop1" type="button" class="btn medkey-action-toggle no-caret" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                    <i class="mdi mdi-dots-vertical" aria-hidden="true"></i>
                  </button>

                  <div class="dropdown-menu dropdown-menu-right movments-action-menu shadow-lg" aria-labelledby="btnGroupDrop1">
                    <a @click="detail(movment.id)" class="dropdown-item py-2">
                      <i class="mdi mdi-eye menu-icon text-primary mr-2"></i> 
                      <span class="font-weight-bold">Détail de la venue</span>
                    </a>
                    <a @click="dme(movment.patient_uuid)" class="dropdown-item py-2">
                      <i class="mdi mdi-folder-account menu-icon text-info mr-2"></i> 
                      <span class="font-weight-bold">Dossier médical (DME)</span>
                    </a>

                    <template v-if="movment.releasedate == null">
                      <div class="dropdown-divider"></div>
                      <a @click="transfer(movment.id)" class="dropdown-item py-2">
                        <i class="mdi mdi-swap-horizontal menu-icon text-warning mr-2"></i> 
                        <span>Effectuer un transfert</span>
                      </a>
                      <a @click="release(movment.id)" class="dropdown-item py-2">
                        <i class="mdi mdi-sign-out menu-icon text-success mr-2"></i> 
                        <span>Enregistrer la sortie</span>
                      </a>
                    </template>
                  </div>
                </div>
              </td>
             </tr>
             <!--<tr v-if="result"><td colspan="8"></td></tr>-->
           </tbody>
         </table>
        </div>

Total : {{count}}

        <b-pagination v-model="page" :total-rows="count" :per-page="pageSize" @change="handlePageChange"
        > </b-pagination>



      <div v-if="indexSpinner" class="spinner-border spinner-border-sm text-primary" style="font-size:11px" role="status">
        <span class="sr-only">Loading...</span>
      </div>
    </div>
  </div>
</div>
</div>
</section>

</template>
<script>


import $ from "jquery";
import "../../../node_modules/bootstrap/dist/js/bootstrap.min.js";
//import Axios from "@/_services/caller.services";
/*import { Bootstrap4Pagination } from 'laravel-vue-pagination';*/

import { movmentService }  from "@/_services/movment_services.js";
export default {

  data() {
    return {

      /**Pagination var**/
      q: "",
      currentTutorial: null,
      currentIndex: -1,
      page: 1,
      count: 0,
      pageSize: 50,
      pageSizes: [50, 250, 1000],

      indexSpinner:false,
      movments: [],

    };
  },

  mounted() {
    this.fetchLastMovement();
  },
  methods: {

    getRequestParams(q, page, pageSize) {
      let params = {};

      if (q) {
        params["q"] = q;
      }

      if (page) {
        params["page"] = page;
      }

      if (pageSize) {
        params["perPage"] = pageSize;
      }

      return params;
    },


    fetchLastMovement() {
      this.indexSpinner = true;

      const params = this.getRequestParams(
        this.q,
        this.page,
        this.pageSize
        );

      movmentService.getAllMovments(params)
      .then(
        (res) => {
          const data = res.data && res.data.data ? res.data.data : {};
          this.movments = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
          this.count = data.total != null ? data.total : (Array.isArray(data) ? data.length : 0);
          this.indexSpinner = false;
        })
      .catch((error) => {
        console.error(error);
        this.movments = [];
        this.count = 0;
        this.indexSpinner = false;
      });
    },

    handlePageChange(value) {
      this.page = value;
      this.fetchLastMovement();
    },

    handlePageSizeChange(event) {
      this.pageSize = event.target.value;
      this.page = 1;
      this.fetchLastMovement();
    }
    ,



    treatement(id) {
      this.$router.push("/movments/treatement/" + id);
    },

    detail(id) {
      this.$router.push("/movments/show/" + id);
    },

    out(id) {
      this.$router.push("/movments/out/" + id);
    },

    transfer(movmentId) {
      const movment = this.movments.find(m => m.id === movmentId);
      if (!movment) {
        this.$toast && this.$toast.error("Mouvement non trouvé", { position: "top-right", timeout: 3000 });
        return;
      }
      if (!movment.uuid) {
        this.$toast && this.$toast.error("UUID du mouvement non disponible. Veuillez rafraîchir la page.", { position: "top-right", timeout: 3000 });
        return;
      }
      this.$router.push({ name: "patients.transfer", params: { movment_uuid: movment.uuid } });
    },

    release(movmentId) {
      const movment = this.movments.find(m => m.id === movmentId);
      if (!movment) {
        this.$toast && this.$toast.error("Mouvement non trouvé", { position: "top-right", timeout: 3000 });
        return;
      }
      if (!movment.uuid) {
        this.$toast && this.$toast.error("UUID du mouvement non disponible. Veuillez rafraîchir la page.", { position: "top-right", timeout: 3000 });
        return;
      }
      this.$router.push({ name: "patients.release", params: { movment_uuid: movment.uuid } });
    },

    dme(patientUuid) {
      if (!patientUuid) {
        this.$toast && this.$toast.error("UUID du patient non disponible", { position: "top-right", timeout: 3000 });
        return;
      }
      this.$router.push({ name: "patients.dme", params: { uuid: patientUuid } });
    },
  }
};
</script>

<style scoped>
@import "../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
/* @import '../../../node_modules/datatables.net-dt/css/jquery.dataTables.css'; */

@import "../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";


.pagination{
  float: right !important;
}

/* Harmonisation visuelle avec le module patient (réutilisation des styles de liste) */
.movments-list-page {
  background: radial-gradient(circle at top left, #f0f9ff 0, #e0f2fe 25%, #f9fafb 60%, #f1f5f9 100%);
  min-height: 100vh;
  padding-top: 0.5rem;
}

.movments-list-title {
  background: linear-gradient(90deg, #011c61, #0ea5e9);
  border: none;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.75rem;
}

.movments-list-title-main {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.movments-list-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.15);
  font-size: 1.4rem;
}

.movments-list-title-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.movments-list-title-label {
  font-weight: 600;
  letter-spacing: 0.02em;
}

.movments-list-title-subtitle {
  font-size: 0.8rem;
  opacity: 0.9;
}

.movments-card-shell {
  border: none;
  border-radius: 0.75rem;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.movments-card-body {
  padding-top: 1rem;
  padding-bottom: 1.5rem;
}

/* Cellule d'action alignée avec le module patient */
.movments-action-cell {
  text-align: center;
  white-space: nowrap;
}


/* Barre de recherche : bordure bleue subtile au survol/focus, pas de vert */
.movments-search-wrap .form-control:hover,
.movments-search-wrap .form-control:focus {
  border-color: #022a8a !important;
  box-shadow: 0 0 0 0.15rem rgba(2, 42, 138, 0.25) !important;
  background-color: #ffffff !important;
  color: #0f172a !important;
}
</style>
