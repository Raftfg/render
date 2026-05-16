<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page Premium -->
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-history text-white"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Historique des Hospitalisations</span>
              <span class="config-list-title-subtitle">Suivi complet des séjours patients.</span>
            </div>
          </div>
        </h3>

        <div class="card config-card-shell">
          <div class="card-body config-card-body">
            <!-- Barre d’outils et Filtres modernisée -->
            <div class="config-toolbar mb-4">
              <div class="row align-items-end">
                <div class="col-12 col-sm-6 col-md-3">
                  <div class="search-wrapper">
                    <label class="config-form-label mb-1">RECHERCHE</label>
                    <input
                      @input="debouncedSearch(q)"
                      type="text"
                      v-model="q"
                      class="form-control config-search-input py-2"
                      placeholder="IPP, Patient, Salle..."
                    >
                    <i class="mdi mdi-magnify search-icon"></i>
                  </div>
                </div>
                <div class="col-12 col-sm-6 col-md-2">
                  <label class="config-form-label mb-1">STATUT</label>
                  <select v-model="filterStatus" @change="applyFilters" class="form-control config-input custom-select-ui py-2">
                    <option value="">Tous les statuts</option>
                    <option value="active">En cours</option>
                    <option value="completed">Terminées</option>
                  </select>
                </div>
                <div class="col-12 col-sm-6 col-md-2">
                  <label class="config-form-label mb-1">DATE DÉBUT</label>
                  <input
                    type="date"
                    v-model="filterDateFrom"
                    @change="applyFilters"
                    class="form-control config-input py-2"
                  >
                </div>
                <div class="col-12 col-sm-6 col-md-2">
                  <label class="config-form-label mb-1">DATE FIN</label>
                  <input
                    type="date"
                    v-model="filterDateTo"
                    @change="applyFilters"
                    class="form-control config-input py-2"
                  >
                </div>
                <div class="col-12 col-md-3 text-md-right text-center mt-2 mt-md-0">
                  <button 
                    @click="resetFilters" 
                    class="btn btn-outline-secondary px-3 py-2 font-weight-600">
                    <i class="mdi mdi-refresh mr-1"></i> Réinitialiser
                  </button>
                </div>
              </div>
            </div>

            <div class="table-responsive config-table-wrap">
              <table class="table table-bordered table-hover mb-0">
                <thead>
                  <tr class="config-table-head-row">
                    <th class="px-3 py-3" style="width: 50px;">#</th>
                    <th class="px-3 py-3">PATIENT & IPP</th>
                    <th class="px-3 py-3">LIT / SALLE</th>
                    <th class="px-3 py-3">SERVICE</th>
                    <th class="px-3 py-3">MÉDECIN</th>
                    <th class="px-3 py-3">ENTRÉE</th>
                    <th class="px-3 py-3">SORTIE / DURÉE</th>
                    <th class="px-3 py-3 text-center" style="width: 140px;">STATUT</th>
                    <th class="px-3 py-3 text-right" style="width: 120px;">ACTIONS</th>
                  </tr>
                </thead>
                <tbody class="config-table-body">
                  <tr v-if="isLoading">
                    <td colspan="8" class="text-center p-5">
                      <div class="spinner-border text-primary" role="status">
                        <span class="sr-only">Chargement...</span>
                      </div>
                    </td>
                  </tr>
                  <tr v-else-if="filteredBedPatients.length === 0">
                    <td colspan="8" class="text-center p-5">
                      <div class="text-muted">
                        <i class="mdi mdi-alert-circle-outline mdi-24px mb-2"></i>
                        <p>Aucune hospitalisation trouvée</p>
                      </div>
                    </td>
                  </tr>
                  <tr v-else v-for="(bp, index) in paginatedBedPatients" :key="bp.uuid">
                    <td class="px-3 py-3 font-weight-600 text-muted">{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                    <td class="px-3 py-3">
                      <div class="d-flex flex-column">
                        <span class="font-weight-600 color-blue-dark">{{ getPatientName(bp.patient) }}</span>
                        <small class="text-muted"><i class="mdi mdi-account-card-details-outline mr-1"></i>{{ bp.patient ? bp.patient.ipp : 'N/A' }}</small>
                      </div>
                    </td>
                    <td class="px-3 py-3">
                      <div class="d-flex flex-column">
                        <span class="font-weight-600 color-blue-dark">{{ bp.bed ? (bp.bed.code || bp.bed.name || 'N/A') : 'N/A' }}</span>
                        <small class="text-muted"><i class="mdi mdi-door mr-1"></i>{{ bp.bed && bp.bed.room ? bp.bed.room.name : 'N/A' }}</small>
                      </div>
                    </td>
                    <td class="px-3 py-3">
                      <span class="badge badge-soft-gray px-2 py-1 text-uppercase font-weight-600">
                        {{ bp.bed && bp.bed.room && bp.bed.room.service ? bp.bed.room.service.name : 'N/A' }}
                      </span>
                    </td>
                    <td class="px-3 py-3">
                      <div class="d-flex flex-column">
                        <span class="font-weight-600 color-blue-dark small">
                          {{ bp.doctor ? (bp.doctor.name || bp.doctor.lastname || '') + ' ' + (bp.doctor.prenom || bp.doctor.firstname || '') : 'Non assigné' }}
                        </span>
                      </div>
                    </td>
                    <td class="px-3 py-3">
                      <div class="d-flex flex-column">
                        <span class="small font-weight-600">{{ formatDate(bp.start_occupation_date_raw || bp.start_occupation_date) }}</span>
                      </div>
                    </td>
                    <td class="px-3 py-3">
                      <div class="d-flex flex-column">
                        <span class="small font-weight-600">{{ bp.end_occupation_date_raw || bp.end_occupation_date ? formatDate(bp.end_occupation_date_raw || bp.end_occupation_date) : 'Séjour actif' }}</span>
                        <small class="text-primary font-weight-600">
                          <i class="mdi mdi-clock-outline mr-1"></i>
                          <span v-if="bp.duration_days !== null && bp.duration_days !== undefined">
                            {{ bp.duration_days }} j
                          </span>
                          <span v-else-if="bp.is_active">
                            {{ calculateDaysFromStart(bp.start_occupation_date_raw || bp.start_occupation_date) }} j (actuel)
                          </span>
                        </small>
                      </div>
                    </td>
                    <td class="px-3 py-3 text-center">
                      <span v-if="bp.is_active" class="badge rounded-pill px-3 py-1 font-weight-600 badge-soft-success">
                        <i class="mdi mdi-pulse mr-1"></i> En cours
                      </span>
                      <span v-else class="badge rounded-pill px-3 py-1 font-weight-600 badge-soft-gray">
                        <i class="mdi mdi-check-circle-outline mr-1"></i> Terminée
                      </span>
                    </td>
                    <td class="px-3 py-3 text-right">
                      <div class="d-flex justify-content-end gap-2">
                        <button
                          v-if="bp.is_active"
                          @click="releasePatient(bp.uuid)"
                          class="btn btn-outline-danger btn-sm rounded-circle p-1 mr-1"
                          style="width: 32px; height: 32px;"
                          v-b-tooltip.hover title="Enregistrer la sortie">
                          <i class="mdi mdi-logout-variant"></i>
                        </button>
                        <button
                          @click="showDetails(bp.uuid)"
                          class="btn btn-outline-primary btn-sm rounded-circle p-1"
                          style="width: 32px; height: 32px;"
                          v-b-tooltip.hover title="Voir les détails">
                          <i class="mdi mdi-eye"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination modernisée -->
            <div class="row mt-4 align-items-center" v-if="totalPages > 1">
              <div class="col-md-6">
                <p class="text-muted small mb-0">
                  Affichage de <strong>{{ ((currentPage - 1) * pageSize) + 1 }}</strong> à <strong>{{ Math.min(currentPage * pageSize, filteredBedPatients.length) }}</strong> 
                  sur <strong>{{ filteredBedPatients.length }}</strong> hospitalisations
                </p>
              </div>
              <div class="col-md-6">
                <nav aria-label="Pagination">
                  <ul class="pagination justify-content-end mb-0">
                    <li class="page-item" :class="{ disabled: currentPage === 1 }">
                      <a class="page-link" href="#" @click.prevent="goToPage(currentPage - 1)">
                        <i class="mdi mdi-chevron-left"></i>
                      </a>
                    </li>
                    <li v-for="page in visiblePages" :key="page" class="page-item" 
                      :class="{ active: page === currentPage, disabled: page === '...' }">
                      <a class="page-link" href="#" @click.prevent="page !== '...' && goToPage(page)">{{ page }}</a>
                    </li>
                    <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                      <a class="page-link" href="#" @click.prevent="goToPage(currentPage + 1)">
                        <i class="mdi mdi-chevron-right"></i>
                      </a>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


<script>

import { bedPatientService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";

export default {
  name: "list-bed-patient",

  data() {
    return {
      bed_patients: [],
      filteredBedPatients: [],
      isLoading: false,
      q: "",
      filterStatus: "",
      filterDateFrom: "",
      filterDateTo: "",
      debouncedSearch: null,
      currentPage: 1,
      pageSize: 10,
    };
  },
  computed: {
    totalPages() {
      return Math.ceil(this.filteredBedPatients.length / this.pageSize);
    },
    paginatedBedPatients() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.filteredBedPatients.slice(start, end);
    },
    visiblePages() {
      const pages = [];
      const total = this.totalPages;
      const current = this.currentPage;
      
      if (total <= 7) {
        // Afficher toutes les pages si moins de 7
        for (let i = 1; i <= total; i++) {
          pages.push(i);
        }
      } else {
        // Afficher avec ellipses
        if (current <= 3) {
          for (let i = 1; i <= 5; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(total);
        } else if (current >= total - 2) {
          pages.push(1);
          pages.push('...');
          for (let i = total - 4; i <= total; i++) {
            pages.push(i);
          }
        } else {
          pages.push(1);
          pages.push('...');
          for (let i = current - 1; i <= current + 1; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(total);
        }
      }
      
      return pages;
    },
  },
  mounted() {
    this.loadBedPatients();
    
    // Debounce pour la recherche
    this.debouncedSearch = this.debounce((query) => {
      this.applyFilters();
    }, 300);
  },
  methods: {
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },
    loadBedPatients() {
      this.isLoading = true;
      
      // Construire les paramètres de requête
      const params = {};
      if (this.filterStatus) {
        params.status = this.filterStatus;
      }
      if (this.filterDateFrom) {
        params.date_from = this.filterDateFrom;
      }
      if (this.filterDateTo) {
        params.date_to = this.filterDateTo;
      }
      if (this.q && this.q.trim() !== "") {
        params.search = this.q.trim();
      }
      
      bedPatientService.getAllBedPatients(params)
        .then((res) => {
          // Gérer différentes structures de réponse
          if (res.data) {
            if (res.data.data && Array.isArray(res.data.data)) {
              this.bed_patients = res.data.data;
            } else if (Array.isArray(res.data)) {
              this.bed_patients = res.data;
            } else {
              this.bed_patients = [];
            }
          } else {
            this.bed_patients = [];
          }
          
          this.applyFilters();
          this.currentPage = 1; // Réinitialiser à la première page
          this.isLoading = false;
        })
        .catch((err) => {
          console.error("Erreur lors du chargement des hospitalisations:", err);
          this.isLoading = false;
          this.$toast.error("Erreur lors du chargement des hospitalisations", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
          });
        });
    },
    applyFilters() {
      let filtered = [...this.bed_patients];

      // Filtre par recherche
      if (this.q && this.q.trim() !== "") {
        const query = this.q.toLowerCase().trim();
        filtered = filtered.filter(bp => {
          const patientName = this.getPatientName(bp.patient).toLowerCase();
          const ipp = (bp.patient && bp.patient.ipp ? bp.patient.ipp : '').toLowerCase();
          const roomName = (bp.bed && bp.bed.room && bp.bed.room.name ? bp.bed.room.name : '').toLowerCase();
          const bedCode = (bp.bed && bp.bed.code ? bp.bed.code : '').toLowerCase();
          return patientName.includes(query) ||
                 ipp.includes(query) ||
                 roomName.includes(query) ||
                 bedCode.includes(query);
        });
      }

      // Filtre par statut
      if (this.filterStatus) {
        if (this.filterStatus === 'active') {
          filtered = filtered.filter(bp => bp.is_active === true);
        } else if (this.filterStatus === 'completed') {
          filtered = filtered.filter(bp => bp.is_active === false);
        }
      }

      // Helper pour parser une date de manière fiable (gère MySQL et ISO)
      const parseDate = (dateStr) => {
        if (!dateStr) return null;
        try {
          // MySQL format "yyyy-mm-dd HH:MM:SS" → ISO
          const mysqlMatch = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2}:\d{2})$/);
          if (mysqlMatch) {
            return new Date(`${mysqlMatch[1]}-${mysqlMatch[2]}-${mysqlMatch[3]}T${mysqlMatch[4]}`);
          }
          const d = new Date(dateStr);
          return isNaN(d.getTime()) ? null : d;
        } catch {
          return null;
        }
      };

      // Filtre par date début (date d'entrée)
      if (this.filterDateFrom) {
        const fromDate = new Date(this.filterDateFrom + 'T00:00:00');
        filtered = filtered.filter(bp => {
          const entryDate = parseDate(bp.start_occupation_date_raw || bp.start_occupation_date);
          if (!entryDate) return false;
          return entryDate >= fromDate;
        });
      }

      // Filtre par date fin (date de sortie)
      if (this.filterDateTo) {
        const toDate = new Date(this.filterDateTo + 'T23:59:59');
        filtered = filtered.filter(bp => {
          // Utiliser la date de sortie si disponible, sinon la date d'entrée (séjours actifs)
          const exitDate = parseDate(bp.end_occupation_date_raw || bp.end_occupation_date);
          const entryDate = parseDate(bp.start_occupation_date_raw || bp.start_occupation_date);
          const dateToCompare = exitDate || entryDate;
          if (!dateToCompare) return false;
          return dateToCompare <= toDate;
        });
      }

      this.filteredBedPatients = filtered;
      this.currentPage = 1; // Réinitialiser à la première page après filtrage
    },
    goToPage(page) {
      if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
        this.currentPage = page;
        // Scroll vers le haut du tableau
        const tableElement = document.getElementById('fixingIssue');
        if (tableElement) {
          tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    },
    resetFilters() {
      this.q = "";
      this.filterStatus = "";
      this.filterDateFrom = "";
      this.filterDateTo = "";
      this.applyFilters();
    },
    getPatientName(patient) {
      if (!patient) return 'N/A';
      const lastname = patient.lastname || '';
      const firstname = patient.firstname || '';
      return `${lastname} ${firstname}`.trim() || 'N/A';
    },
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        let normalized = dateString;

        // Handle PHP format "dd-mm-yyyy HH:MM:SS" which JS Date cannot parse
        const phpDateRegex = /^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}:\d{2}:\d{2})$/;
        const match = dateString.match(phpDateRegex);
        if (match) {
          // Convert "dd-mm-yyyy HH:MM:SS" → "yyyy-mm-ddTHH:MM:SS" (ISO 8601)
          normalized = `${match[3]}-${match[2]}-${match[1]}T${match[4]}`;
        }

        const date = new Date(normalized);
        // Vérifier que la date est valide
        if (isNaN(date.getTime())) {
          return 'N/A';
        }
        return date.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch (e) {
        return 'N/A';
      }
    },
    calculateDaysFromStart(startDate) {
      if (!startDate) return 0;
      try {
        let normalized = startDate;

        // Handle PHP format "dd-mm-yyyy HH:MM:SS" which JS Date cannot parse
        const phpDateRegex = /^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}:\d{2}:\d{2})$/;
        const match = startDate.match(phpDateRegex);
        if (match) {
          normalized = `${match[3]}-${match[2]}-${match[1]}T${match[4]}`;
        }

        const start = new Date(normalized);
        if (isNaN(start.getTime())) return 0;
        const now = new Date();
        const diffTime = Math.abs(now - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
      } catch (e) {
        return 0;
      }
    },
    showDetails(uuid) {
      this.$router.push("/hospitalization/history/" + uuid + "/details");
    },
    releasePatient(uuid) {
      if (confirm("Voulez-vous vraiment enregistrer la sortie de ce patient et libérer son lit ?")) {
        bedPatientService.release(uuid)
          .then((res) => {
            this.$toast.success("Patient sorti et lit libéré !", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
            });
            this.loadBedPatients();
          })
          .catch((err) => {
            console.error("Erreur lors de la sortie:", err);
            this.$toast.error("Erreur lors de la sortie du patient", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
            });
          });
      }
    },
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";

.config-list-page {
  padding: 1.5rem;
  background: radial-gradient(circle at top left, #f0f9ff 0, #f9fafb 40%, #ffffff 100%);
  min-height: 100vh;
}

.config-list-title {
  background-color: #011c61 !important;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
  font-size: 1.25rem;
  border-radius: 1rem;
}

.config-list-title-main {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.config-list-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  background-color: rgba(255, 255, 255, 0.12);
}

.config-list-title-text {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.config-list-title-label {
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.config-list-title-subtitle {
  font-size: 0.85rem;
  opacity: 0.9;
  margin-top: 0.1rem;
}

.config-card-shell {
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
  background: white;
}

.config-toolbar-row {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.config-search-input {
  border-radius: 0.5rem;
  padding: 0.5rem 1rem 0.5rem 2.5rem;
  border: 1px solid #e2e8f0;
}

.search-wrapper { position: relative; }
.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
}

/* Responsive: search input full width on mobile */
@media (max-width: 576px) {
  .config-search-input {
    padding-left: 2.5rem;
  }
  .config-list-title {
    font-size: 1rem;
  }
  .config-list-title-main {
    flex-direction: column;
    text-align: center;
  }
  .config-list-title-icon {
    display: none;
  }
  .config-card-body {
    padding: 1rem;
  }
  /* Hide less important columns on mobile */
  .config-table-head-row th:nth-child(4),
  .config-table-head-row th:nth-child(5),
  .config-table-body td:nth-child(4),
  .config-table-body td:nth-child(5) {
    display: none;
  }
}

@media (max-width: 768px) {
  .config-toolbar {
    flex-direction: column;
  }
  .config-toolbar .row {
    margin-left: 0;
    margin-right: 0;
  }
  .config-toolbar .row > [class*="col-"] {
    padding-left: 0.5rem;
    padding-right: 0.5rem;
    margin-bottom: 0.75rem;
  }
  .config-list-page {
    padding: 0.75rem;
  }
  .config-card-shell {
    border-radius: 0.5rem;
  }
  /* Pagination stack vertically on mobile */
  .pagination .page-link {
    padding: 0.25rem 0.5rem;
    font-size: 0.85rem;
  }
}

.config-table-wrap {
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
  overflow-x: auto;
}

.config-table-head-row {
  background: linear-gradient(90deg, rgba(1, 28, 97, 0.08), rgba(1, 28, 97, 0.02));
}

.config-table-head-row th {
  border-bottom: 1px solid rgba(148, 163, 184, 0.6) !important;
  font-weight: 600;
  font-size: 0.85rem;
  text-transform: uppercase;
  color: #0f172a;
}

.badge-soft-success { background-color: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
.badge-soft-gray { background-color: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }

.color-blue-dark { color: #011c61; }
.font-weight-600 { font-weight: 600; }

.config-form-label { font-weight: 600; font-size: 0.7rem; color: #64748b; text-transform: uppercase; display: block; }
.config-input { border-radius: 0.5rem; border: 1px solid #e2e8f0; padding: 0.6rem 0.75rem; font-weight: 500;}
.config-input:focus { border-color: #011c61; box-shadow: 0 0 0 3px rgba(1, 28, 97, 0.1); }

.pagination .page-link { border-radius: 8px; margin: 0 3px; color: #011c61; }
.pagination .page-item.active .page-link { background-color: #011c61; border-color: #011c61; }

.custom-select-ui {
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 14px 10px;
}
</style>

<style>
/* Permettre le scroll natif horizontal sur les tables responsives */
.table-responsive { overflow-x: auto; }
</style>
