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
            <i class="mdi mdi-hospital-marker"></i>
          </span>
          <div class="movments-list-title-text">
            <span class="movments-list-title-label">
              Venues en cours
            </span>
            <span class="movments-list-title-subtitle">
              Surveillez et gérez les séjours des patients en temps réel.
            </span>
          </div>
        </div>
      </h3>
    <div class="card movments-card-shell">

      <div class="card-body movments-card-body">
        <div class="input-group input-group-sm mb-3 w-100">
          <router-link to="/movments/create">
            <button class="btn btn-primary btn-sm" type="button">Nouvelle venue</button>
          </router-link>
            &nbsp;&nbsp;
            <div class="movments-search-wrap">
              <input v-on:keyup="page = 1; fetchLastMovement()" type="text" v-model="q" class="form-control rounded-pill py-3" placeholder="Rechercher une venue ..."
              aria-label="" />
            </div>

            <select style="width:100px; height:35px !important ; border-radius:20px !important ;" class="" v-model="pageSize" @change="handlePageSizeChange($event)">
              <option v-for="size in pageSizes" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
          </div>


          <!-- OPTIMISATION: Skeleton loaders pour affichage progressif -->
          <div v-if="indexSpinner && movments.length === 0" class="table-responsive" style="min-height:200px">
            <table class="table table-bordered table-hover">
              <thead>
                <tr style="background-color: rgb(216, 218, 216)">
                  <th>#</th>
                  <th>IPP</th>
                  <th>Patient</th>
                  <th>Service</th>
                  <th>Type</th>
                  <th>Téléphone</th>
                  <th>Arrivée le</th>
                  <th class="text-center action-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="n in 10" :key="`skeleton-${n}`">
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="table-responsive" style="min-height:400px" >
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
                <th>Type</th>
                <th>Téléphone</th>
                <th>Arrivée le</th>
                <th class="text-center action-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="movments.length === 0 && !indexSpinner">
                <td colspan="8" class="text-center p-4">
                  <p class="text-muted">Aucune venue en cours</p>
                </td>
              </tr>
              <tr
              v-for="(movment, index) in movments"
              :key="movment.id || `movment-${index}`"
              :style="movment.releasedate != null ? { 'background-color': '#f4f4f4', 'color': '#888' } : { 'background-color': 'white' }"
              >
              <td>{{ (page - 1) * pageSize + index + 1 }}</td>
              <td>{{ movment.ipp || 'N/A' }}</td>
              <td :class="{ 'font-weight-bold': movment.releasedate == null }"> {{ movment.lastname || '' }} {{ movment.firstname || '' }}</td>
              <td> {{ movment.services_name || 'Non assigné' }}</td>
              <td>
                <span v-if="movment.admission_type" 
                      :class="{
                        'badge movments-badge-programmee': movment.admission_type === 'programmée',
                        'badge movments-badge-urgence': movment.admission_type === 'urgence',
                        'badge movments-badge-traite': movment.admission_type === 'traité'
                      }"
                      style="text-transform: capitalize;">
                  {{ movment.admission_type }}
                </span>
                <span v-else class="text-muted">-</span>
              </td>
              <td>{{ movment.phone || 'N/A' }}</td>
              <td> {{ formatDate(movment.arrivaldate || movment.created_at) }}</td>
              <td class="movments-action-cell text-center">
                <div class="btn-group btn-group-sm" role="group">
                  <button id="btnGroupDrop1" type="button" class="btn btn-outline-light medkey-action-toggle no-caret" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                    <i class="mdi mdi-dots-vertical" aria-hidden="true"></i>
                  </button>
                  <div class="dropdown-menu dropdown-menu-right movments-action-menu shadow-lg" aria-labelledby="btnGroupDrop1">
                    <a v-if="!movment.releasedate" @click="treatement(movment.id)" class="dropdown-item py-2" style="cursor: pointer;">
                      <i class="mdi mdi-stethoscope text-danger menu-icon mr-2"></i>
                      <span class="font-weight-bold">Traiter la venue</span>
                    </a>
                    <a @click="detail(movment.id)" class="dropdown-item py-2" style="cursor: pointer;">
                      <i class="mdi mdi-eye text-primary menu-icon mr-2"></i>
                      <span class="font-weight-bold">Détail de la venue</span>
                    </a>
                    <a @click="dme(movment.patient_uuid)" class="dropdown-item py-2" style="cursor: pointer;">
                      <i class="mdi mdi-folder-account text-info mr-2"></i>
                      <span class="font-weight-bold">Dossier médical (DME)</span>
                    </a>
                    
                    <template v-if="!movment.releasedate">
                      <div class="dropdown-divider"></div>
                      <a @click="switchTreatmentService(movment.id)" class="dropdown-item py-2 text-warning" style="cursor: pointer;">
                        <i class="mdi mdi-directions-fork mr-2"></i>
                        <span>Orienter vers un service</span>
                      </a>
                      <a @click="release(movment.id)" class="dropdown-item py-2" style="cursor: pointer;">
                        <i class="mdi mdi-sign-out text-success mr-2"></i>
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
      <OrientationModal ref="orientationModal" @success="fetchLastMovement" />
    </section>
</template>
<script>


import $ from "jquery";
import "../../../node_modules/bootstrap/dist/js/bootstrap.min.js";
//import Axios from "@/_services/caller.services";
/*import { Bootstrap4Pagination } from 'laravel-vue-pagination';*/

import { movmentService }  from "@/_services/movment_services.js";
import OrientationModal from "../module-medicalServices/OrientationModal.vue";

export default {
  components: {
    OrientationModal
  },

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

      // OPTIMISATION: Le backend Laravel utilise page (1-based) et perPage
      if (page) {
        params["page"] = page; // Laravel pagination est 1-based
      }

      if (pageSize) {
        params["perPage"] = pageSize; // Le backend attend perPage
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

      movmentService.getActiveMovments(params)
      .then(
        (res) => {
          console.log("Réponse API mouvements:", res);
          if (res.data && res.data.data) {
            // Gérer la structure de réponse Laravel pagination
            const data = res.data.data;
            this.movments = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
            this.count = data.total || (Array.isArray(data) ? data.length : 0);
            
            console.log("Mouvements chargés:", this.movments.length);
            console.log("Total:", this.count);
            
            // Vérifier que chaque mouvement a bien un UUID
            this.movments.forEach((mov, idx) => {
              if (!mov.uuid) {
                console.warn(`Mouvement ${idx} (ID: ${mov.id}) n'a pas d'UUID`);
              }
              if (!mov.patient_uuid) {
                console.warn(`Mouvement ${idx} (ID: ${mov.id}) n'a pas de patient_uuid`);
              }
            });
          } else {
            this.movments = [];
            this.count = 0;
          }
          this.indexSpinner = false;
        })
      .catch(() => {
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
    },

    treatement(id) {
      this.$router.push("/medical-services/treatement/" + id);
    },

    detail(id) {
      this.$router.push("/movments/show/" + id);
    },

    out(id) {
      this.$router.push("/movments/out/" + id);
    },

    billing(id) {
      this.$router.push("/payement/create/" + id);
    },

    transfer(movmentId) {
      // Pour les transferts V4, on utilise l'UUID du mouvement (si disponible dans l'objet)
      const movment = this.movments.find(m => m.id === movmentId);
      
      if (!movment) {
        this.$toast.error("Mouvement non trouvé", {
          position: "top-right",
          timeout: 3000,
        });
        return;
      }
      
      // Vérifier si l'UUID est disponible
      if (!movment.uuid) {
        this.$toast.error("UUID du mouvement non disponible. Veuillez rafraîchir la page.", {
          position: "top-right",
          timeout: 3000,
        });
        return;
      }
      
      this.$router.push({ name: "patients.transfer", params: { movment_uuid: movment.uuid } });
    },
    release(movmentId) {
      const movment = this.movments.find(m => m.id === movmentId);
      
      if (!movment) {
        this.$toast.error("Mouvement non trouvé", {
          position: "top-right",
          timeout: 3000,
        });
        return;
      }
      
      // Vérifier si l'UUID est disponible
      if (!movment.uuid) {
        this.$toast.error("UUID du mouvement non disponible. Veuillez rafraîchir la page.", {
          position: "top-right",
          timeout: 3000,
        });
        return;
      }
      
      this.$router.push({ name: "patients.release", params: { movment_uuid: movment.uuid } });
    },
    dme(patientUuid) {
      if (!patientUuid) {
        this.$toast.error("UUID du patient non disponible", {
          position: "top-right",
          timeout: 3000,
        });
        return;
      }
      this.$router.push({ name: "patients.dme", params: { uuid: patientUuid } });
    },
    switchTreatmentService(id){
      this.$refs.orientationModal.open(id);
    },

    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch (error) {
        return dateString;
      }
    }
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

/* OPTIMISATION: Styles pour skeleton loaders (affichage progressif) */
.skeleton-loader {
  height: 20px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s ease-in-out infinite;
  border-radius: 4px;
  margin: 5px 0;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* Amélioration de la performance du rendu */
.table tbody tr {
  transition: background-color 0.2s ease;
}

.table tbody tr:hover {
  background-color: #f8f9fa;
}

/* Harmonisation visuelle avec le module patient */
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

/* Badges type admission (sans vert) */
.movments-badge-programmee {
  background-color: #011c61;
  color: #fff;
}
.movments-badge-urgence {
  background-color: #b91c1c;
  color: #fff;
}
.movments-badge-traite {
  background-color: #4b5563; /* Gris foncé pour le statut traité */
  color: #fff;
}

.movment-row-released {
  background-color: rgba(243, 244, 246, 0.8) !important;
  color: #6b7280;
  transition: all 0.3s ease;
}

.movment-row-released:hover {
  background-color: rgba(229, 231, 235, 1) !important;
}

.movment-row-released td {
  border-color: rgba(209, 213, 219, 0.5) !important;
}

.movments-search-wrap {
  flex: 1 1 200px;
  min-width: 0;
}

.movments-search-wrap .form-control {
  width: 100%;
}

/* Barre de recherche : bordure bleue subtile au survol/focus, pas de vert */
.movments-search-wrap .form-control:hover,
.movments-search-wrap .form-control:focus {
  border-color: #022a8a !important;
  box-shadow: 0 0 0 0.15rem rgba(2, 42, 138, 0.25) !important;
  background-color: #ffffff !important;
  color: #0f172a !important;
}

/* Cellule d'action alignée avec le module patient */
.movments-action-cell {
  text-align: center;
  white-space: nowrap;
  position: static !important;
}

.movments-action-cell .btn-group {
  position: static !important;
}

/* Forcer le menu à s'afficher au-dessus du conteneur responsive en cassant la hiérarchie de positionnement */
.table-responsive {
  overflow: auto !important; /* On garde le scroll horizontal */
}
</style>
