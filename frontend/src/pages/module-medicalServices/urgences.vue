<template>
  <section class="container-scroller">
   <div class="row">
    <div class="col-lg-12 grid-margin">
      <h3
        class="card-title text-white rounded p-3 mb-3 d-flex align-items-center"
        style="background: linear-gradient(135deg, #011c61 0%, #003399 100%); box-shadow: 0 4px 15px rgba(1, 28, 97, 0.2);"
      >
        <i class="mdi mdi-ambulance mdi-24px mr-3"></i>
        <div class="d-flex flex-column text-left">
          <span class="font-weight-bold" style="font-size: 1.1rem; line-height: 1.2;">Urgences</span>
          <span class="small opacity-75" style="font-size: 0.85rem;">Liste des patients en traitement</span>
        </div>
      </h3>
    <div class="card" >

      <div class="card-body" >
        <div class="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-3">
          <div class="search-bar-wrap flex-grow-1" style="max-width: 500px;">
            <div class="input-group">
              <div class="input-group-prepend">
                <span class="input-group-text bg-white border-right-0 rounded-left-pill px-3">
                  <i class="mdi mdi-magnify text-primary"></i>
                </span>
              </div>
              <input 
                v-on:keyup.enter="page = 1; fetchLastMovement()" 
                type="text" 
                v-model="q" 
                class="form-control border-left-0 rounded-right-pill py-2" 
                placeholder="Rechercher une venue ou IPP ..."
              >
            </div>
          </div>

          <div class="d-flex align-items-center">
            <span class="text-muted small mr-2">Afficher :</span>
            <select class="custom-select custom-select-sm rounded-pill px-3" style="width: 80px;" v-model="pageSize" @change="handlePageSizeChange($event)">
              <option v-for="size in pageSizes" :key="size" :value="size">{{ size }}</option>
            </select>
          </div>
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
                <th class="text-center action-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              <!-- 1. Chargement : skeleton -->
              <template v-if="indexSpinner">
                <tr v-for="n in 5" :key="`skeleton-${n}`">
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                  <td><div class="skeleton-loader"></div></td>
                </tr>
              </template>
              <!-- 2. Liste vide : un seul message centré -->
              <template v-else-if="!movments || movments.length === 0">
                <tr>
                  <td colspan="7" class="text-center p-4 text-muted">
                    Aucun patient en traitement trouvé
                  </td>
                </tr>
              </template>
              <!-- 3. Données -->
              <template v-else>
                <tr
                  v-for="(movment, index) in movments"
                  :key="movment.id || `row-${index}`"
                  :style="movment.releasedate != null ? { 'background-color': '#f4f4f4', 'color': '#888' } : { 'background-color': 'white' }"
                >
                  <td>{{ (page - 1) * pageSize + index + 1 }}</td>
                  <td>{{ movment.ipp || 'N/A' }}</td>
                  <td :class="{ 'font-weight-bold': movment.releasedate == null }">{{ movment.lastname || '' }} {{ movment.firstname || '' }}</td>
                  <td>{{ movment.services_name || 'N/A' }}</td>
                  <td>{{ movment.phone || 'N/A' }}</td>
                  <td>{{ movment.human_arrival_date || 'N/A' }}</td>
                  <td class="text-center">
                    <div class="btn-group" role="group">
                      <button
                        type="button"
                        class="btn medkey-action-toggle no-caret"
                        data-toggle="dropdown"
                        aria-haspopup="true"
                        aria-expanded="false"
                      >
                        <i class="mdi mdi-dots-vertical" aria-hidden="true"></i>
                      </button>
                      <div class="dropdown-menu dropdown-menu-right shadow-lg" aria-labelledby="btnGroupDrop1" style="border-radius: 8px;">
                        <a @click="detail(movment.id)" class="dropdown-item py-2" style="cursor: pointer;">
                          <i class="mdi mdi-eye text-primary mr-2"></i>
                          <span class="font-weight-bold">Détail de la venue</span>
                        </a>
                        <a v-if="!movment.releasedate" @click="treatement(movment.id)" class="dropdown-item py-2" style="cursor: pointer;">
                          <i class="mdi mdi-stethoscope text-danger mr-2"></i>
                          <span class="font-weight-bold">Traiter le patient</span>
                        </a>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>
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
      service_code : 'urgence'

    };
  },

  mounted() {
    this.fetchLastMovement();
  },


  methods: {

    getRequestParams(q, page, pageSize,service_code) {
      let params = {};

      if (q) {
        params["q"] = q;
      }

      if (service_code) {
        params["service_code"] = service_code;
      }



      if (page) {
        params["page"] = page - 1;
      }

      if (pageSize) {
        params["size"] = pageSize;
      }

      return params;
    },


    async fetchLastMovement() {
      this.indexSpinner = true;

      try {
        const params = this.getRequestParams(
          this.q,
          this.page,
          this.pageSize,
          this.service_code,
        );

        const res = await movmentService.getActiveConsultaionMovments(params);
        
        if (res && res.data && res.data.data) {
          this.movments = res.data.data.data || [];
          this.count = res.data.data.total || 0;
        } else {
          this.movments = [];
          this.count = 0;
        }
        
        this.indexSpinner = false;
      } catch (error) {
        console.error("Erreur lors du chargement des mouvements:", error);
        this.movments = [];
        this.count = 0;
        this.indexSpinner = false;
        
        // Afficher un message d'erreur à l'utilisateur
        if (this.$toast) {
          this.$toast.error("Erreur lors du chargement des données", {
            position: "top-right",
            timeout: 3000,
          });
        }
      }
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

    movmentHistory(id) {
      this.$router.push("/movment/history/" + id);
    },

    switchTreatmentService(id){
     this.$router.push("/movment/s_switch/" + id);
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

.action-th {
  width: 100px;
}

.action-toggle-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid #dee2e6;
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  cursor: pointer;
  transition: all 0.2s ease;
  outline: none;
}

.action-toggle-circle:hover {
  background-color: #f8f9fa;
  border-color: #adb5bd;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.action-toggle-circle::after {
  display: none !important;
}

.search-bar-wrap {
  flex: 1 1 200px;
  min-width: 0;
  margin-right: 1rem;
}

.search-bar-wrap .form-control:hover,
.search-bar-wrap .form-control:focus {
  border-color: #011c61 !important;
  box-shadow: 0 0 0 0.15rem rgba(1, 28, 97, 0.15) !important;
  background-color: #ffffff !important;
}

.dropdown-item {
  display: flex !important;
  align-items: center !important;
  padding: 0.5rem 1.5rem !important;
}

.dropdown-item i {
  width: 20px;
  text-align: center;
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

.movment-row-released {
  background-color: rgba(243, 244, 246, 0.8) !important;
  color: #6b7280;
  opacity: 0.7;
}

.movment-row-released:hover {
  background-color: rgba(229, 231, 235, 1) !important;
}
</style>
