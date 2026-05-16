<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page Premium -->
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-door-open text-white"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Gestion des Salles</span>
              <span class="config-list-title-subtitle">Configuration des espaces d'accueil et d'hospitalisation.</span>
            </div>
          </div>
        </h3>

        <div class="card config-card-shell">
          <div class="card-body config-card-body">
            <!-- Barre d’outils modernisée -->
            <div class="config-toolbar mb-4">
              <div class="config-toolbar-row justify-content-between w-100">
                <div class="config-title-inline">
                    <h4 class="font-weight-600 color-blue-dark mb-0">Liste des salles disponibles</h4>
                </div>
                <div class="d-flex align-items-center">
                  <div class="search-wrapper mr-3">
                    <input 
                      @input="debouncedSearch(q)" 
                      type="text" 
                      v-model="q" 
                      class="form-control config-search-input" 
                      placeholder="Rechercher une salle..."
                    >
                    <i class="mdi mdi-magnify search-icon"></i>
                  </div>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm btn-new-config"
                    data-toggle="modal" 
                    data-target="#addRoomModal"
                    @click="clearData"
                  >
                    <i class="mdi mdi-plus-circle mr-1"></i>
                    Nouvelle Salle
                  </button>
                </div>
              </div>
            </div>

            <div class="table-responsive config-table-wrap">
              <table class="table table-bordered table-hover mb-0">
                <thead>
                  <tr class="config-table-head-row">
                    <th class="px-2 py-3" style="width: 50px;">#</th>
                    <th class="px-2 py-3">CODE</th>
                    <th class="px-2 py-3">DÉSIGNATION</th>
                    <th class="px-2 py-3 text-center">SERVICE</th>
                    <th class="px-2 py-3 text-center" style="width: 100px;">OCCUPATION</th>
                    <th class="px-2 py-3 text-center" style="width: 100px;">LIBRE</th>
                    <th class="px-2 py-3 text-right">PRIX (FCFA)</th>
                    <th class="px-2 py-3 text-right" style="width: 90px;">ACTIONS</th>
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
                  <tr v-else-if="paginatedRooms.length === 0">
                    <td colspan="8" class="text-center p-5">
                      <div class="text-muted">
                        <i class="mdi mdi-alert-circle-outline mdi-24px mb-2"></i>
                        <p>Aucune salle trouvée</p>
                      </div>
                    </td>
                  </tr>
                  <tr v-else v-for="(room, index) in paginatedRooms" :key="room.uuid">
                    <td class="px-2 py-3 font-weight-600 text-muted">{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                    <td class="px-2 py-3">
                      <span class="badge badge-soft-gray px-2 py-1">{{ room.code || 'N/A' }}</span>
                    </td>
                    <td class="px-2 py-3">
                      <div class="d-flex align-items-center">
                        <div class="config-item-icon mr-3">
                          <i class="mdi mdi-door color-blue-dark"></i>
                        </div>
                        <span class="font-weight-600 color-blue-dark">{{ room.name }}</span>
                      </div>
                    </td>
                    <td class="px-2 py-3 text-center">
                      <span class="badge badge-soft-blue px-2 py-1 text-uppercase">
                        {{ room.service ? room.service.name : 'N/A' }}
                      </span>
                    </td>
                    <td class="px-2 py-3 text-center font-weight-bold">
                      <span :class="(room.occupied_beds_count || 0) >= (room.total_beds_count || 0) ? 'text-danger' : 'text-success'">
                        {{ room.occupied_beds_count || 0 }} / {{ room.total_beds_count || 0 }}
                      </span>
                    </td>
                    <td class="px-2 py-3 text-center">
                      <span class="badge rounded-pill px-3 py-1 font-weight-600" 
                        :class="(room.total_beds_count - room.occupied_beds_count) > 0 ? 'badge-soft-success' : 'badge-soft-danger'">
                        {{ (room.total_beds_count || 0) - (room.occupied_beds_count || 0) }}
                      </span>
                    </td>
                    <td class="px-2 py-3 font-weight-bold color-blue-dark text-right">
                      {{ room.price ? room.price.toLocaleString() : '0' }}
                    </td>
                    <td class="px-2 py-3 text-right config-action-cell">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light config-action-toggle dropdown-toggle"
                          data-toggle="dropdown"
                          data-boundary="window"
                          aria-haspopup="true"
                          aria-expanded="false"
                        >
                          <i class="mdi mdi-dots-vertical text-dark" aria-hidden="true"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-right config-action-menu">
                          <a @click="preparingForHospitalization(room.uuid)" 
                            class="dropdown-item"
                            data-toggle="modal" data-target="#hospitalizePatient">
                            <i class="mdi mdi-account-arrow-right text-primary"></i>
                            <span>Affecter Patient</span>
                          </a>
                          <hr class="m-1" />
                          <a @click="preparingForRoomUpdate(room.uuid)" 
                            class="dropdown-item"
                            data-toggle="modal" data-target="#updateRoomModal">
                            <i class="mdi mdi-pencil text-primary"></i>
                            <span>Modifier</span>
                          </a>
                          <hr class="m-1" />
                          <a @click="supprimer(getRoomIndex(room))" class="dropdown-item text-danger">
                            <i class="mdi mdi-delete"></i>
                            <span>Supprimer</span>
                          </a>
                        </div>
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
                  Affichage de <strong>{{ ((currentPage - 1) * pageSize) + 1 }}</strong> à <strong>{{ Math.min(currentPage * pageSize, filteredRooms.length) }}</strong> 
                  sur <strong>{{ filteredRooms.length }}</strong> salles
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

    <!-- Modales modernisées -->
    <!-- Modal Ajouter -->
    <div class="modal fade" id="addRoomModal" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg w-100">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-plus-box mr-2"></i> Nouvelle Salle
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="createRoom">
              <div class="form-group mb-4">
                <label class="config-form-label">DÉSIGNATION <span class="text-danger">*</span></label>
                <input
                  v-model="room.name"
                  type="text"
                  class="form-control config-input"
                  :class="{ 'is-invalid': formErrors.name.haveError }"
                  placeholder="Ex: Salle d'Observation A"
                  required
                />
                <div class="invalid-feedback" v-if="formErrors.name.haveError">
                  {{ formErrors.name.message }}
                </div>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="form-group mb-4">
                    <label class="config-form-label">CAPACITÉ (LITS) <span class="text-danger">*</span></label>
                    <input
                      v-model="room.bed_capacity"
                      type="number"
                      class="form-control config-input"
                      :class="{ 'is-invalid': formErrors.bed_capacity.haveError }"
                      placeholder="Nombre de lits"
                      required
                    />
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group mb-4">
                    <label class="config-form-label">COÛT / JOUR (FCFA)</label>
                    <input
                      v-model="room.price"
                      type="number"
                      class="form-control config-input"
                      :class="{ 'is-invalid': formErrors.price.haveError }"
                      placeholder="Prix de la salle"
                    />
                  </div>
                </div>
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">SERVICE ATTACHÉ <span class="text-danger">*</span></label>
                <select
                  v-model="room.services_id"
                  class="form-control config-input custom-select-ui"
                  :class="{ 'is-invalid': formErrors.services_id && formErrors.services_id.haveError }"
                  required
                >
                  <option value="" disabled>Sélectionner un service</option>
                  <option v-for="service in services" :key="service.id" :value="service.id">
                    {{ service.name }}
                  </option>
                </select>
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">DESCRIPTION</label>
                <textarea
                  v-model="room.description"
                  class="form-control config-input"
                  rows="3"
                  placeholder="Informations complémentaires..."
                ></textarea>
              </div>

              <div class="config-modal-footer px-0 pb-0 border-top-0 mt-4">
                <button type="button" class="btn btn-outline-secondary px-4 mr-2" data-dismiss="modal" @click="clearData">Annuler</button>
                <button type="submit" class="btn btn-primary px-5 btn-new-config">Ajouter la salle</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Modifier -->
    <div class="modal fade" id="updateRoomModal" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg w-100">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-pencil-box mr-2"></i> Modification de la Salle
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearRoomData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="updateRoom">
                <div class="form-group mb-4">
                <label class="config-form-label">DÉSIGNATION <span class="text-danger">*</span></label>
                <input
                  v-model="room.name"
                  type="text"
                  class="form-control config-input"
                  :class="{ 'is-invalid': formErrors.name.haveError }"
                  required
                />
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="form-group mb-4">
                    <label class="config-form-label">CAPACITÉ (LITS) <span class="text-danger">*</span></label>
                    <input
                      v-model="room.bed_capacity"
                      type="number"
                      class="form-control config-input"
                      :class="{ 'is-invalid': formErrors.bed_capacity.haveError }"
                      required
                    />
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group mb-4">
                    <label class="config-form-label">COÛT / JOUR (FCFA)</label>
                    <input
                      v-model="room.price"
                      type="number"
                      class="form-control config-input"
                      :class="{ 'is-invalid': formErrors.price.haveError }"
                    />
                  </div>
                </div>
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">SERVICE ATTACHÉ <span class="text-danger">*</span></label>
                <select
                  v-model="room.services_id"
                  class="form-control config-input custom-select-ui"
                  required
                >
                  <option v-for="service in services" :key="service.id" :value="service.id">
                    {{ service.name }}
                  </option>
                </select>
              </div>

              <div class="config-modal-footer px-0 pb-0 border-top-0 mt-4">
                <button type="button" class="btn btn-outline-secondary px-4 mr-2" data-dismiss="modal" @click="clearRoomData">Annuler</button>
                <button type="submit" class="btn btn-primary px-5 btn-new-config">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Affecter Patient -->
    <div class="modal fade" id="hospitalizePatient" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg w-100">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-account-plus mr-2"></i> Affecter un patient
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="hospitalizePatient">
              <div class="form-group mb-4">
                <label class="config-form-label">PATIENT <span class="text-danger">*</span></label>
                <select v-model="hospitalization.patient_id" class="form-control config-input custom-select-ui" required>
                  <option value="null" disabled>Sélectionner un patient</option>
                  <option v-if="!movments || movments.length === 0" disabled>Aucune venue en cours (Mouvement actif)</option>
                  <option v-for="(patient, index) in movments" :key="'pat-'+index" :value="patient.uuid || patient.id">
                    {{ (patient.ipp || '') + ' - ' + (patient.lastname || patient.nom || '') + ' ' + (patient.firstname || patient.prenom || '') }}
                  </option>
                </select>
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">LIT DISPONIBLE <span class="text-danger">*</span></label>
                <select v-model="hospitalization.bed_id" class="form-control config-input custom-select-ui" required>
                  <option value="null" disabled>Sélectionner un lit</option>
                  <option v-if="!beds || beds.length === 0" disabled>Aucun lit disponible</option>
                  <option v-for="(bed, index) in beds" :key="'bed-'+index" :value="bed.uuid || bed.id">
                    {{ bed.name || bed.code }}
                  </option>
                </select>
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">MÉDECIN TRAITANT <span class="text-danger">*</span></label>
                <select v-model="hospitalization.doctor_id" class="form-control config-input custom-select-ui" required>
                  <option value="null" disabled>Sélectionner un médecin</option>
                  <option v-if="!doctors || doctors.length === 0" disabled>Aucun médecin disponible</option>
                  <option v-for="(doctor, index) in doctors" :key="'doc-'+index" :value="doctor.uuid || doctor.id">
                    {{ (doctor.name || doctor.lastname || '') + ' ' + (doctor.prenom || doctor.firstname || '') }}
                  </option>
                </select>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="form-group mb-4">
                    <label class="config-form-label">DATE DÉBUT <span class="text-danger">*</span></label>
                    <input 
                      v-model="hospitalization.start_occupation_date" 
                      type="date" 
                      class="form-control config-input" 
                      :min="selectedPatientArrivalDate"
                      required 
                    />
                    <small v-if="dateError" class="text-danger font-weight-600 mt-1 d-block">
                      {{ dateError }}
                    </small>
                    <small v-else-if="selectedPatientArrivalDate" class="text-muted mt-1 d-block">
                      Admission le : {{ new Date(selectedPatientArrivalDate).toLocaleDateString() }}
                    </small>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group mb-4">
                    <label class="config-form-label">NOMBRE DE JOURS PRÉVU</label>
                    <input v-model="hospitalization.number_of_days" type="number" min="1" class="form-control config-input" />
                  </div>
                </div>
              </div>

              <div class="config-modal-footer px-0 pb-0 border-top-0 mt-4">
                <button type="button" class="btn btn-outline-secondary px-4 mr-2" data-dismiss="modal">Annuler</button>
                <button type="submit" class="btn btn-primary px-5 btn-new-config">Affecter</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


<script>
import $ from "jquery";
import "bootstrap/dist/js/bootstrap.min.js"; // Import propre de bootstrap
import "select2";

import { roomService } from "@/_services";
import { bedPatientService } from "@/_services";
import { patientService } from "@/_services";
import { movmentService }  from "@/_services/movment_services.js";
import { serviceService } from "@/_services";
import { userService } from "@/_services";
import { debounceSearch } from "@/_services/debounce.service";
import cacheService from "@/_services/cache.service";

import { useToast, POSITION } from "vue-toastification";

export default {
  name: "list-room",

  data() {
    return {
       /**Pagination movement**/
      q: "",
      currentTutorial: null,
      currentIndex: -1,
      count: 0,
      pageSize: 50,
      pageSizes: [50, 250, 1000],
      indexSpinner: false,
      movments: [],
      doctors: [],
      rooms: [],
      beds: [],
      patients: [],
      services: [],
      isLoading: false,
      currentPage: 1,
      debouncedSearch: null,
      hospitalization:{
        bed_id: null,
        patient_id: null,
        doctor_id: null,
        start_occupation_date: new Date().toISOString().substr(0, 10),
        number_of_days: 1,
        comment: '',
      },
      room: {
        name: "",
        bed_capacity: "",
        price: "",
        services_id: "",
        options: [],
        description: "",
      },
      bed: {
        name: "",
        room_id: null,
      },
      deleteIndex: null,
      deleteName: "",
      table: null,
      formErrors: { 
        name: {
          haveError: false,
          message: "",
        },
        bed_capacity: {
          haveError: false,
          message: "",
        },
        services_id: {
          haveError: false,
          message: "",
        },
        description: {
          haveError: false,
          message: "",
        },
        price: {
          haveError: false,
          message: "",
        },
        bed: {
          name: {
            haveError: false,
            message: "",
          },
          room_id: {
            haveError: false,
            message: "",
          },
        },
      },
    };
  },
  computed: {
    filteredRooms() {
      if (!this.q || this.q.trim() === "") {
        return this.rooms;
      }
      const query = this.q.toLowerCase().trim();
      return this.rooms.filter(room => {
        const code = (room.code || '').toLowerCase();
        const name = (room.name || '').toLowerCase();
        const serviceName = (room.service && room.service.name ? room.service.name : '').toLowerCase();
        return code.includes(query) || name.includes(query) || serviceName.includes(query);
      });
    },
    totalPages() {
      return Math.ceil(this.filteredRooms.length / this.pageSize);
    },
    paginatedRooms() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.filteredRooms.slice(start, end);
    },
    visiblePages() {
      const pages = [];
      const total = this.totalPages;
      const current = this.currentPage;
      
      if (total <= 7) {
        for (let i = 1; i <= total; i++) {
          pages.push(i);
        }
      } else {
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
    selectedPatientArrivalDate() {
      const selected = this.movments.find(m => m.uuid === this.hospitalization.patient_id);
      return selected && selected.arrivaldate ? selected.arrivaldate.substr(0, 10) : null;
    },
    dateError() {
      if (this.selectedPatientArrivalDate && this.hospitalization.start_occupation_date) {
        if (this.hospitalization.start_occupation_date < this.selectedPatientArrivalDate) {
          return "La date d'affectation est antérieure à l'admission.";
        }
      }
      return null;
    }
  },
  watch: {
    'hospitalization.patient_id': function(newVal) {
      if (newVal) {
        const selected = this.movments.find(m => m.uuid === newVal);
        if (selected && selected.arrivaldate) {
            const arrivalDateOnly = selected.arrivaldate.substr(0, 10);
            if (!this.hospitalization.start_occupation_date || this.hospitalization.start_occupation_date < arrivalDateOnly) {
                this.hospitalization.start_occupation_date = arrivalDateOnly;
            }
        }
      }
    }
  },
  mounted() {
    this.isLoading = true;

    // Initialize debounce BEFORE template interactions
    this.debouncedSearch = this.debounce((query) => {
      this.currentPage = 1;
    }, 300);

    Promise.all([
      serviceService.getAllServices().catch(err => {
        console.error("Erreur chargement services:", err);
        return { data: { data: [] } };
      }),
      patientService.getAllPatients().catch(err => {
        console.error("Erreur chargement patients:", err);
        return { data: { data: [] } };
      }),
      roomService.getAllRooms().catch(err => {
        console.error("Erreur chargement chambres:", err);
        return { data: { data: [] } };
      })
    ]).then(([servicesRes, patientsRes, roomsRes]) => {
      // Extraire les services
      if (servicesRes.data && servicesRes.data.data) {
        this.services = Array.isArray(servicesRes.data.data) ? servicesRes.data.data : [];
      }
      
      // Extraire les patients
      if (patientsRes.data && patientsRes.data.data) {
        this.patients = Array.isArray(patientsRes.data.data) ? patientsRes.data.data : [];
      }
      
      // Extraire les chambres
      if (roomsRes.data) {
        // RoomsResource retourne une structure paginée
        if (roomsRes.data.data && Array.isArray(roomsRes.data.data)) {
          this.rooms = roomsRes.data.data;
        } else if (Array.isArray(roomsRes.data)) {
          this.rooms = roomsRes.data;
        } else {
          this.rooms = [];
        }
      } else {
        this.rooms = [];
      }
      
      console.log("Chambres chargées:", this.rooms.length);
      
      this.currentPage = 1; // Réinitialiser à la première page
      this.isLoading = false;
    }).catch(error => {
      console.error("Erreur lors du chargement des données:", error);
      this.isLoading = false;
      this.$toast.error("Erreur lors du chargement des données", {
        position: POSITION.TOP_RIGHT,
        timeout: 3000,
      });
    });
  },
  methods: {
    hospitalizePatient()
    { 
      // Trouver le mouvement sélectionné pour comparer les dates
      const selectedMovment = this.movments.find(m => m.uuid === this.hospitalization.patient_id);
      
      if (selectedMovment && selectedMovment.arrivaldate) {
        const arrivalDate = new Date(selectedMovment.arrivaldate);
        const assignDate = new Date(this.hospitalization.start_occupation_date);
        
        // Comparaison des dates (sans les heures pour être souple sur les secondes)
        arrivalDate.setHours(0,0,0,0);
        assignDate.setHours(0,0,0,0);
        
        if (assignDate < arrivalDate) {
          this.$toast.error(`La date d'affectation ne peut pas être antérieure à la date d'admission (${new Date(selectedMovment.arrivaldate).toLocaleDateString()})`, {
            position: POSITION.TOP_RIGHT,
            timeout: 5000,
          });
          return;
        }
      }

      console.log(this.hospitalization);
      bedPatientService.addBedPatient(this.hospitalization)
      .then((res) => {
        console.log(res);
        // Close the "Add Room" modal
        $('#hospitalizePatient').modal('hide');
        this.$toast.success("Enregistrement effectué avec succès !", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
          bodyStyle: {
            borderRadius: "10px",
            backgroundColor: "#f0f0f0",
            color: "#333",
            fontWeight: "bold",
          },
        });
        // Catch room_id before reset to refresh available beds
        const currentRoomUuid = this.hospitalization.room_id;

        // Reset hospitalization form
        this.hospitalization = {
          bed_id: null,
          patient_id: null,
          doctor_id: null,
          start_occupation_date: new Date().toISOString().substr(0, 10),
          number_of_days: 1,
          comment: '',
        };

        // Refresh rooms first, THEN reload available beds for the same room
        this.refreshRooms().then(() => {
          if (currentRoomUuid) {
            this.preparingForHospitalization(currentRoomUuid);
          }
        }).catch(err => {
          console.error("Erreur lors du rafraîchissement après affectation:", err);
        });
      })
      .catch((err) => {
        console.log(err);
        this.$toast.error(err.response?.data?.message || "Erreur lors de l'affectation du patient.", {
          position: POSITION.TOP_RIGHT,
          timeout: 5000,
        });
      });
    },
    getRequestParams(q, page, pageSize) {
      let params = {};

      if (q) {
        params["q"] = q;
      }

      if (page) {
        params["page"] = page - 1;
      }

      if (pageSize) {
        params["size"] = pageSize;
      }

      return params;
    },
    fetchLastMovement() {
      // Chargement exclusif pour le menu déroulant (ne pas hériter de la recherche de salle this.q)
      const params = this.getRequestParams("", 1, 1000);

      movmentService.getActiveMovments(params)
      .then(
        (res) => {
          this.movments = res.data?.data?.data || res.data?.data || res.data || [];
          console.log("Mouvements actifs chargés pour affectation:", this.movments);
        })
      .catch((error) => {
        console.error("Erreur chargement active movements:", error);
      });
    },
    fetchDoctors() {
      userService.getDoctors()
      .then((res) => {
        // Extraction robuste du tableau de médecins (gestion des différents niveaux d'empaquetage)
        let data = res.data?.data || res.data || [];
        // Si data.data existe encore (double emballage), on descend d'un niveau
        if (data && data.data && Array.isArray(data.data)) {
          this.doctors = data.data;
        } else if (Array.isArray(data)) {
          this.doctors = data;
        } else {
          this.doctors = [];
        }
        console.log("Médecins chargés:", this.doctors);
      })
      .catch((err) => {
        console.error("Erreur chargement médecins:", err);
      });
    },
    preparingForHospitalization(uuid){
      this.hospitalization.room_id = uuid;
      this.hospitalization.doctor_id = null;

      this.fetchLastMovement();
      this.fetchDoctors();
      roomService.getFreeBeds(uuid)
      .then((res) => {
        this.beds = res.data?.data || res.data || [];
        console.log(res);
      })
      .catch((err) => {
        console.log(err);
      });
    },
    refreshRooms(){
      this.isLoading = true;
      // Force cache invalidation before fetching fresh data
      cacheService.invalidate('/rooms');
      return roomService.getAllRooms().then((res) => {
        // RoomsResource retourne une structure paginée
        if (res.data) {
          if (res.data.data && Array.isArray(res.data.data)) {
            this.rooms = res.data.data;
          } else if (Array.isArray(res.data)) {
            this.rooms = res.data;
          } else {
            this.rooms = [];
          }
        } else {
          this.rooms = [];
        }

        this.currentPage = 1; // Réinitialiser à la première page
        this.isLoading = false;
        console.log("Salles rafraîchies:", this.rooms.length);
      }).catch(err => {
        console.error("Erreur lors du rechargement des chambres:", err);
        this.isLoading = false;
        this.$toast.error("Erreur lors du rechargement des chambres", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
        });
        throw err; // Re-throw pour permettre le chaînage .catch()
      });
    },
    clearRoomData(){
      this.room =  {
        name: "",
        bed_capacity: "",
        price: "",
        services_id: "",
        options: [],
        description: "",
      };
    },
    preparingForRoomUpdate(uuid){
      this.clearRoomData();
      this.clearRoomError();
      roomService.getRoom(uuid).then((res) => {
        console.log(res);
        this.room = res.data.data;
        this.room.uuid = uuid;
      });
    },
    clearRoomError(){
      this.formErrors ={ 
        name: {
          haveError: false,
          message: "",
        },
        bed_capacity: {
          haveError: false,
          message: "",
        },
        services_id: {
          haveError: false,
          message: "",
        },
        bed: {
          name: {
            haveError: false,
            message: "",
          },
          room_id: {
            haveError: false,
            message: "",
          },
        },
        description: {
          haveError: false,
          message: "",
        },
        price: {
          haveError: false,
          message: "",
        },
      };
    },
    clearData(){
      this.clearRoomData();
      this.clearRoomError();
    },
    createRoom()
    {
      this.clearRoomError();

      if (this.room.name === "" || this.room.name === null || this.room.name == "null") {
        this.formErrors.name.message = 'Veuillez entrez la désignation.';
        this.formErrors.name.haveError = true;
        return;
      }
      if (this.room.bed_capacity === "" || this.room.bed_capacity === null || this.room.bed_capacity == "null") {
        this.formErrors.bed_capacity.message = 'Veuillez entrez la capacité.';
        this.formErrors.bed_capacity.haveError = true;
        return;
      }
      if (!this.room.services_id || this.room.services_id === "" || this.room.services_id == "null") {
        if (!this.formErrors.services_id) {
          this.formErrors.services_id = { haveError: false, message: "" };
        }
        this.formErrors.services_id.message = 'Veuillez sélectionner un service.';
        this.formErrors.services_id.haveError = true;
        return;
      }

      roomService
      .addRoom(this.room)
      .then((response) => {
        //Reset form field and errors and refresh rooms tab
        this.clearData();
        this.refreshRooms();

        // Close the "Add Room" modal
        $('#addRoomModal').modal('hide');

        this.$toast.success("Enregistrement effectué avec succès !", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
          bodyStyle: {
            borderRadius: "10px",
            backgroundColor: "#f0f0f0",
            color: "#333",
            fontWeight: "bold",
          },
        });
      })
      .catch((error) => {
        console.log(error);
        const errors = error.response?.data?.errors;
        if (errors) {
          if (errors.name) {
            this.formErrors.name.message = errors.name[0];
            this.formErrors.name.haveError = true;
          }
          if (errors.bed_capacity) {
            this.formErrors.bed_capacity.message = errors.bed_capacity[0];
            this.formErrors.bed_capacity.haveError = true;
          }
          if (errors.description) {
            this.formErrors.description.message = errors.description[0];
            this.formErrors.description.haveError = true;
          }
          if (errors.price) {
            this.formErrors.price.message = errors.price[0];
            this.formErrors.price.haveError = true;
          }
        } else if (!error.response) {
          this.$toast.error("Erreur réseau. Vérifiez votre connexion.", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
          });
        }
      });
    },
    updateRoom() {
      this.clearRoomError();

      if (this.room.name === "" || this.room.name === null || this.room.name == "null") {
        this.formErrors.name.message = 'Veuillez entrez la désignation.';
        this.formErrors.name.haveError = true;
        return;
      }
      if (this.room.bed_capacity === "" || this.room.bed_capacity === null || this.room.bed_capacity == "null") {
        this.formErrors.bed_capacity.message = 'Veuillez entrez la capacité.';
        this.formErrors.bed_capacity.haveError = true;
        return;
      }
      if (!this.room.services_id || this.room.services_id === "" || this.room.services_id == "null") {
        if (!this.formErrors.services_id) {
          this.formErrors.services_id = { haveError: false, message: "" };
        }
        this.formErrors.services_id.message = 'Veuillez sélectionner un service.';
        this.formErrors.services_id.haveError = true;
        return;
      }

      roomService
      .updateRoom(this.room)
      .then((response) => {
        //Reset form field and errors and refresh rooms tab
        this.clearData();
        this.refreshRooms();

        // Close the "Update Room" modal
        $('#updateRoomModal').modal('hide');

        this.$toast.success("Modification effectuée avec succès !", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
          bodyStyle: {
            borderRadius: "10px",
            backgroundColor: "#f0f0f0",
            color: "#333",
            fontWeight: "bold",
          },
        });
      })
      .catch((error) => {
        console.log(error);
        const errors = error.response?.data?.errors;
        if (errors) {
          if (errors.name) {
            this.formErrors.name.message = errors.name[0];
            this.formErrors.name.haveError = true;
          }
          if (errors.bed_capacity) {
            this.formErrors.bed_capacity.message = errors.bed_capacity[0];
            this.formErrors.bed_capacity.haveError = true;
          }
          if (errors.description) {
            this.formErrors.description.message = errors.description[0];
            this.formErrors.description.haveError = true;
          }
          if (errors.price) {
            this.formErrors.price.message = errors.price[0];
            this.formErrors.price.haveError = true;
          }
        } else if (!error.response) {
          this.$toast.error("Erreur réseau. Vérifiez votre connexion.", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
          });
        }
      });
    },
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
    getRoomIndex(room) {
      return this.filteredRooms.findIndex(r => r.uuid === room.uuid);
    },
    goToPage(page) {
      if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
        this.currentPage = page;
        const tableElement = document.querySelector('.table-responsive');
        if (tableElement) {
          tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    },
    supprimer(index) {
      const room = this.filteredRooms[index];
      if (!room) return;
      
      this.$swal({
        title: "Êtes-vous sûr ?",
        text: `Voulez-vous vraiment supprimer la salle : ${room.name} ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer !",
        cancelButtonText: "Annuler",
      }).then((result) => {
        if (result.isConfirmed || result.value) {
          roomService
            .deleteRoom(room.uuid)
            .then((res) => {
              this.refreshRooms();
              this.$toast.success(res.data?.data?.message || res.data?.message || "Suppression réussie.", {
                position: POSITION.TOP_RIGHT,
                timeout: 3000,
                bodyStyle: { borderRadius: "10px", backgroundColor: "#f0f0f0", color: "#333", fontWeight: "bold" },
              });
            })
            .catch((err) => {
              this.$toast.error(err.response?.data?.data?.message || err.response?.data?.message || "Erreur de suppression.", {
                position: POSITION.TOP_RIGHT,
                timeout: 3000,
              });
            });
        }
      });
    },
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
@import "../../../../node_modules/select2/dist/css/select2.css";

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
  border: none;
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

.config-list-title-icon i {
  font-size: 1.5rem;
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

.config-card-body {
  padding: 1.5rem;
}

.config-toolbar-row {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.config-search-input {
  border-radius: 999px;
  padding: 0.5rem 1.25rem 0.5rem 2.5rem;
  border: 1px solid #e2e8f0;
  min-width: 300px;
  font-size: 0.9rem;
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

/* Responsive */
@media (max-width: 768px) {
  .config-toolbar-row {
    flex-direction: column;
    align-items: stretch !important;
    gap: 0.75rem;
  }
  .config-search-input {
    min-width: unset;
    width: 100%;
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
  /* Hide Service column on mobile */
  .config-table-head-row th:nth-child(4),
  .config-table-body td:nth-child(4) {
    display: none;
  }
  .pagination .page-link {
    padding: 0.25rem 0.5rem;
    font-size: 0.85rem;
  }
}

.btn-new-config {
  border-radius: 999px;
  padding: 0.5rem 1.5rem;
  font-weight: 600;
  background-color: #011c61;
  border: none;
  transition: all 0.3s ease;
}

.btn-new-config:hover {
  background-color: #022a8a;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(1, 28, 97, 0.2);
}

.config-table-wrap {
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
  min-height: 250px;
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
  letter-spacing: 0.06em;
  color: #0f172a;
}

.config-item-icon {
  width: 36px;
  height: 36px;
  background-color: #f0f7ff;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.config-action-toggle {
  border-radius: 999px;
  padding: 0.25rem 0.5rem;
  border-color: rgba(148, 163, 184, 0.5) !important;
  background-color: #ffffff;
}

.config-action-menu {
  min-width: 220px;
  padding: 0.5rem 0;
  border-radius: 0.6rem;
  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.25);
  border: 1px solid rgba(148, 163, 184, 0.3);
  z-index: 1050;
}

.config-action-menu .dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  padding: 0.6rem 1rem;
  font-weight: 500;
}

.badge-soft-blue { background-color: rgba(1, 28, 97, 0.08); color: #011c61; border: 1px solid rgba(1, 28, 97, 0.1); }
.badge-soft-gray { background-color: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
.badge-soft-success { background-color: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
.badge-soft-danger { background-color: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }

.color-blue-dark { color: #011c61; }
.font-weight-600 { font-weight: 600; }

/* Modal Styles */
.config-modal { background: white; border-radius: 1rem; }
.config-modal-header {
  padding: 1.25rem 1.5rem;
  background: linear-gradient(135deg, #011c61 0%, #022a8a 100%);
  color: white;
  border-radius: 1rem 1rem 0 0;
}
.config-modal-title { margin: 0; font-weight: 600; font-size: 1.1rem; }
.config-form-label { font-weight: 600; font-size: 0.75rem; color: #64748b; text-transform: uppercase; margin-bottom: 0.5rem; display: block; }
.config-input { border-radius: 0.5rem; border: 1px solid #e2e8f0; padding: 0.6rem 0.75rem; transition: all 0.2s ease; font-weight: 500; }
.config-input:focus { border-color: #011c61; box-shadow: 0 0 0 3px rgba(1, 28, 97, 0.1); }

.custom-select-ui {
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 16px 12px;
}

.pagination .page-link { border-radius: 8px; margin: 0 3px; color: #011c61; }
.pagination .page-item.active .page-link { background-color: #011c61; border-color: #011c61; }
</style>
