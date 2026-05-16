<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <!-- En-tête Dynamique -->
        <h3
          class="card-title text-white rounded p-3 mb-3 d-flex align-items-center"
          :style="headerStyle"
        >
          <i :class="['mdi', serviceIcon, 'mdi-24px mr-3']"></i>
          <div class="d-flex flex-column text-left">
            <span class="font-weight-bold" style="font-size: 1.1rem; line-height: 1.2;">{{ displayServiceName }}</span>
            <span class="small opacity-75" style="font-size: 0.85rem;">Liste des patients en traitement</span>
          </div>
        </h3>

        <div class="card">
          <div class="card-body">
            <!-- Barre de Recherche & Filtres -->
            <div class="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-3">
              <div class="search-bar-wrap flex-grow-1" style="max-width: 500px;">
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0 rounded-left-pill px-3">
                      <i class="mdi mdi-magnify text-primary"></i>
                    </span>
                  </div>
                  <input 
                    v-on:keyup.enter="page = 1; fetchPatients()" 
                    type="text" 
                    v-model="q" 
                    class="form-control border-left-0 rounded-right-pill py-2" 
                    placeholder="Rechercher un patient ou IPP ..."
                  >
                </div>
              </div>

              <div class="d-flex align-items-center">
                <span class="text-muted small mr-2">Afficher :</span>
                <select class="custom-select custom-select-sm rounded-pill px-3" style="width: 80px;" v-model="pageSize" @change="handlePageSizeChange">
                  <option v-for="size in pageSizes" :key="size" :value="size">{{ size }}</option>
                </select>
                <button @click="fetchPatients" class="btn btn-light btn-sm rounded-circle ml-2" title="Rafraîchir">
                  <i class="mdi mdi-refresh" :class="{'mdi-spin': indexSpinner}"></i>
                </button>
              </div>
            </div>

            <!-- Tableau des Patients -->
            <div class="table-responsive" style="min-height:300px">
              <table class="table table-bordered table-hover">
                <thead>
                  <tr style="background-color: #f8fafc">
                    <th>#</th>
                    <th>IPP</th>
                    <th>Patient</th>
                    <th>Téléphone</th>
                    <th>Arrivée le</th>
                    <th class="text-center action-th">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <!-- Skeleton Loaders -->
                  <template v-if="indexSpinner && movments.length === 0">
                    <tr v-for="n in 5" :key="`skeleton-${n}`">
                      <td v-for="i in 6" :key="i"><div class="skeleton-loader"></div></td>
                    </tr>
                  </template>
                  
                  <!-- Liste Vide -->
                  <tr v-else-if="movments.length === 0">
                    <td colspan="6" class="text-center p-5 text-muted">
                      <i class="mdi mdi-account-off-outline mdi-48px d-block mb-2"></i>
                      Aucun patient trouvé pour ce service
                    </td>
                  </tr>

                  <!-- Données -->
                  <tr
                    v-for="(movment, index) in movments"
                    :key="movment.id || `mov-${index}`"
                    :style="movment.releasedate ? { 'background-color': '#f8f9fa', 'color': '#adb5bd' } : { 'background-color': 'white' }"
                  >
                    <td>{{ (page - 1) * pageSize + index + 1 }}</td>
                    <td><span class="badge badge-outline-primary">{{ movment.ipp || 'N/A' }}</span></td>
                    <td class="font-weight-bold">{{ movment.lastname }} {{ movment.firstname }}</td>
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
                        <div class="dropdown-menu dropdown-menu-right shadow-lg" style="border-radius: 12px; border: none; padding: 8px;">
                          <a @click="detail(movment.id)" class="dropdown-item py-2" style="cursor: pointer;">
                            <i class="mdi mdi-eye text-primary mr-2"></i>
                            <span>Détail de la venue</span>
                          </a>
                          
                          <template v-if="!movment.releasedate">
                            <a @click="treatement(movment.id)" class="dropdown-item py-2" style="cursor: pointer;">
                              <i class="mdi mdi-stethoscope text-success mr-2"></i>
                              <span class="font-weight-bold">Traiter le patient</span>
                            </a>
                            <div class="dropdown-divider"></div>
                            <a @click="orientate(movment.id)" class="dropdown-item py-2 text-warning" style="cursor: pointer;">
                              <i class="mdi mdi-directions-fork mr-2"></i>
                              <span>Orienter vers un service</span>
                            </a>
                            <a @click="release(movment.id)" class="dropdown-item py-2 text-danger" style="cursor: pointer;">
                              <i class="mdi mdi-logout mr-2"></i>
                              <span>Enregistrer la sortie</span>
                            </a>
                          </template>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            <div class="d-flex justify-content-between align-items-center mt-4">
              <div class="small text-muted">Total : <b>{{ count }}</b> patient(s)</div>
              <b-pagination
                v-model="page"
                :total-rows="count"
                :per-page="pageSize"
                @change="handlePageChange"
                class="mb-0"
                hide-goto-end-buttons
              ></b-pagination>
            </div>
          </div>
        </div>
      </div>
    </div>
    <OrientationModal ref="orientationModal" @success="fetchPatients" />
  </section>
</template>

<script>
import { movmentService } from "@/_services/movment_services.js";
import OrientationModal from "./OrientationModal.vue";
import Axios from "@/_services/caller.services";

export default {
  name: "ServiceDashboard",
  components: {
    OrientationModal
  },
  props: {
    service_code: {
      type: String,
      required: false
    }
  },
  data() {
    return {
      movments: [],
      count: 0,
      page: 1,
      pageSize: 50,
      pageSizes: [50, 250, 500],
      q: "",
      indexSpinner: false,
      serviceInfo: null,
      
      // Mapping des icônes par code service
      iconMap: {
        'laboratoire': 'mdi-test-tube',
        'infirmerie': 'mdi-nurse',
        'urgences': 'mdi-ambulance',
        'pediatrie': 'mdi-baby-face-outline',
        'consultation': 'mdi-doctor',
        'maternite': 'mdi-human-pregnant',
        'chirurgie': 'mdi-knife',
        'imagerie': 'mdi-radiology-box',
        'bloc-operatoire': 'mdi-hospital-building'
      }
    };
  },
  computed: {
    currentServiceCode() {
      return this.service_code || this.$route.params.service_code;
    },
    serviceIcon() {
      return this.iconMap[this.currentServiceCode] || 'mdi-hospital-marker';
    },
    displayServiceName() {
      return this.serviceInfo ? this.serviceInfo.name : (this.currentServiceCode ? this.currentServiceCode.charAt(0).toUpperCase() + this.currentServiceCode.slice(1) : 'Service');
    },
    headerStyle() {
      return {
        background: 'linear-gradient(135deg, #011c61 0%, #003399 100%)',
        boxShadow: '0 4px 15px rgba(1, 28, 97, 0.2)'
      };
    }
  },
  watch: {
    '$route.params.service_code': {
      immediate: true,
      handler() {
        this.page = 1;
        this.fetchPatients();
      }
    }
  },
  methods: {
    async fetchPatients() {
      this.indexSpinner = true;
      try {
        const params = {
          service_code: this.currentServiceCode,
          q: this.q,
          page: this.page,
          perPage: this.pageSize
        };

        const res = await movmentService.getActiveConsultaionMovments(params);
        
        if (res && res.data && res.data.data) {
          this.movments = res.data.data.data || [];
          this.count = res.data.data.total || 0;
          // Si le backend renvoie le nom du service, on le récupère
          if (res.data.message && res.data.message.includes('pour ')) {
             const name = res.data.message.split('pour ')[1];
             this.serviceInfo = { name: name };
          }
        }
      } catch (error) {
        console.error("Erreur chargement patients:", error);
        if (this.$toast) this.$toast.error("Erreur de connexion au serveur");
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
    orientate(id) {
      this.$refs.orientationModal.open(id);
    },
    release(id) {
      this.$router.push("/movments/out/" + id);
    }
  }
};
</script>

<style scoped>
.action-th { width: 80px; }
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
.dropdown-item {
  display: flex !important;
  align-items: center !important;
  transition: all 0.2s;
}
.dropdown-item:hover {
  background-color: #f8fafc !important;
  transform: translateX(3px);
}
.gap-3 { gap: 1rem; }
.badge-outline-primary {
  color: #011c61 !important;
  border: 1px solid #011c61 !important;
  background-color: transparent !important;
  font-weight: 600;
}
</style>
