<template>
  <section class="container-scroller service-patients-page">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3
          class="card-title text-white rounded p-3 mb-3 text-center service-header-title"
        >
          <i class="mdi mdi-account-group mr-2"></i>
          <b>{{ serviceName }}</b> : Liste des patients en traitement
        </h3>
        
        <div class="card service-card">
          <div class="card-body">
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 gap-3">
              <div class="search-bar-wrap w-100 w-md-50">
                <input 
                  v-on:keyup.enter="page = 1; fetchPatients()" 
                  type="text" 
                  v-model="q" 
                  class="form-control rounded-pill py-3" 
                  placeholder="Rechercher un patient (IPP, Nom, Prénom)..."
                >
              </div>

              <div class="d-flex align-items-center gap-2">
                <span class="text-muted small mr-2">Afficher</span>
                <select class="custom-select custom-select-sm rounded-pill px-3" v-model="pageSize" @change="handlePageSizeChange" style="width: auto;">
                  <option v-for="size in pageSizes" :key="size" :value="size">{{ size }}</option>
                </select>
                <button @click="fetchPatients" class="btn btn-primary rounded-pill ml-2 btn-refresh">
                  <i class="mdi mdi-refresh" :class="{'mdi-spin': indexSpinner}"></i>
                </button>
              </div>
            </div>

            <div class="table-responsive" style="min-height:300px">
              <table class="table table-hover custom-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>IPP</th>
                    <th>Patient</th>
                    <th>Téléphone</th>
                    <th>Date d'arrivée</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="indexSpinner && movments.length === 0" v-for="n in 5" :key="`skeleton-${n}`">
                    <td v-for="i in 6" :key="i"><div class="skeleton-loader"></div></td>
                  </tr>
                  <tr v-else-if="movments.length === 0">
                    <td colspan="6" class="text-center py-5">
                      <div class="empty-state">
                        <i class="mdi mdi-account-search-outline mdi-48px text-muted"></i>
                        <p class="mt-2 text-muted">Aucun patient en traitement trouvé</p>
                      </div>
                    </td>
                  </                  <tr v-else v-for="(movment, index) in movments" :key="movment.id"
                    :style="movment.releasedate != null ? { 'background-color': '#f4f4f4', 'color': '#888' } : { 'background-color': 'white' }"
                  >
                    <td><span class="badge badge-light text-dark">{{ (page - 1) * pageSize + index + 1 }}</span></td>
                    <td><strong class="text-primary">{{ movment.ipp || 'N/A' }}</strong></td>
                    <td>
                      <div class="d-flex align-items-center">
                        <div class="avatar-sm mr-2 bg-soft-primary text-primary rounded-circle d-flex align-items-center justify-content-center">
                          {{ (movment.lastname || '?').charAt(0) }}
                        </div>
                        <div>
                          <p class="mb-0" :class="{ 'font-weight-bold': movment.releasedate == null }">{{ movment.lastname }} {{ movment.firstname }}</p>
                          <small class="text-muted">{{ movment.gender || '' }}</small>
                        </div>
                      </div>
                    </td>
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
                          <a @click="detail(movment.id)" class="dropdown-item py-2" href="javascript:void(0)">
                            <i class="mdi mdi-eye text-primary mr-2"></i>
                            <span class="font-weight-bold">Détail de la venue</span>
                          </a>
                          <a v-if="!movment.releasedate" @click="treatement(movment.id)" class="dropdown-item py-2" href="javascript:void(0)">
                            <i class="mdi mdi-stethoscope text-success mr-2"></i>
                            <span class="font-weight-bold">Traiter le patient</span>
                          </a>
                          <template v-if="!movment.releasedate">
                            <div class="dropdown-divider"></div>
                            <a @click="billing(movment.id)" class="dropdown-item py-2" href="javascript:void(0)">
                              <i class="mdi mdi-cash-multiple text-warning mr-2"></i>
                              <span>Facturation</span>
                            </a>
                            <a @click="out(movment.id)" class="dropdown-item py-2" href="javascript:void(0)">
                              <i class="mdi mdi-logout text-danger mr-2"></i>
                              <span>Enregistrer la sortie</span>
                            </a>
                          </template>
                          <div class="dropdown-divider"></div>
                          <a @click="movmentHistory(movment.patients_id || movment.patient_id)" class="dropdown-item py-2" href="javascript:void(0)">
                            <i class="mdi mdi-history text-primary mr-2"></i>
                            <span>Historique des venues</span>
                          </a>
                        </div>
                      </div>
                    </td> 
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4">
              <p class="text-muted small mb-3 mb-md-0">
                Affichage de {{ movments.length }} sur {{ count }} patients
              </p>
              <b-pagination
                v-model="page"
                :total-rows="count"
                :per-page="pageSize"
                @change="handlePageChange"
                class="pagination-rounded border-0"
              ></b-pagination>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import Axios from "@/_services/caller.services";
import { movmentService } from "@/_services/movment_services.js";

export default {
  name: "PatientsByService",
  props: {
    services_id: {
      type: [Number, String],
      required: true
    }
  },
  data() {
    return {
      serviceName: "Chargement...",
      q: "",
      page: 1,
      count: 0,
      pageSize: 50,
      pageSizes: [25, 50, 100, 500],
      indexSpinner: false,
      movments: [],
    };
  },
  watch: {
    services_id: {
      immediate: true,
      handler() {
        this.page = 1;
        this.fetchServiceInfo();
        this.fetchPatients();
      }
    }
  },
  methods: {
    async fetchServiceInfo() {
      try {
        const res = await Axios.get(`/services/${this.services_id}`);
        if (res.data && res.data.data) {
          this.serviceName = res.data.data.name;
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des infos du service:", error);
      }
    },
    async fetchPatients() {
      this.indexSpinner = true;
      try {
        const params = {
          service_id: this.services_id,
          q: this.q,
          page: this.page,
          size: this.pageSize
        };

        // Utilisons une route spécifique si elle existe, sinon filtrer sur /movments
        const res = await Axios.get(`/movments/services/${this.services_id}`, { params });
        
        if (res.data && res.data.data) {
          this.movments = res.data.data.data || res.data.data || [];
          this.count = res.data.data.total || this.movments.length || 0;
        }
      } catch (error) {
        console.error("Erreur lors du chargement des patients:", error);
        if (this.$toast) this.$toast.error("Erreur de chargement");
      } finally {
        this.indexSpinner = false;
      }
    },
    handlePageChange(value) {
      this.page = value;
      this.fetchPatients();
    },
    handlePageSizeChange() {
      this.page = 1;
      this.fetchPatients();
    },
    treatement(id) {
      this.$router.push("/medical-services/treatement/" + id);
    },
    detail(id) {
      this.$router.push("/movments/show/" + id);
    },
    billing(id) {
      this.$router.push("/payement/create/" + id);
    },
    out(id) {
      this.$router.push("/movments/out/" + id);
    },
    movmentHistory(id) {
      this.$router.push("/movments/history/" + id);
    }
  }
};
</script>

<script setup>
// Note: setup script block for potential future usage
</script>

<style scoped>
.service-patients-page {
  padding-top: 1rem;
}

.service-header-title {
  background: linear-gradient(135deg, #011c61 0%, #0ea5e9 100%);
  border: none;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.service-card {
  border: none;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0,0,0,0.05);
}

.rounded-pill {
  border-radius: 50px !important;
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

.dropdown-item {
  display: flex !important;
  align-items: center !important;
  padding: 0.5rem 1.5rem !important;
}

.dropdown-item i {
  width: 20px;
  text-align: center;
}

.bg-soft-primary {
  background-color: rgba(1, 28, 97, 0.1);
}

.avatar-sm {
  width: 32px;
  height: 32px;
  font-size: 12px;
  font-weight: bold;
}

.custom-table thead th {
  border-top: none;
  background-color: #f8fafc;
  color: #64748b;
  text-transform: uppercase;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.025em;
  padding: 1rem;
}

.custom-table tbody td {
  padding: 1rem;
  vertical-align: middle;
}

.pagination-rounded >>> .page-item .page-link {
  border-radius: 50% !important;
  margin: 0 3px;
  border: none;
  width: 35px;
  height: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
}

.pagination-rounded >>> .page-item.active .page-link {
  background-color: #011c61;
  color: white;
}

.skeleton-loader {
  height: 20px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s ease-in-out infinite;
  border-radius: 4px;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.gap-2 { gap: 0.5rem; }
.gap-3 { gap: 1rem; }

@media (max-width: 768px) {
  .service-header-title { font-size: 1.1rem; }
}
</style>
