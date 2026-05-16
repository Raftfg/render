<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page Premium -->
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-bed-empty text-white"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Répertoire des Lits</span>
              <span class="config-list-title-subtitle">Gestion de l'inventaire des lits par salle et service.</span>
            </div>
          </div>
        </h3>

        <div class="card config-card-shell">
          <div class="card-body config-card-body">
            <!-- Barre d’outils modernisée -->
            <div class="config-toolbar mb-4">
              <div class="config-toolbar-row justify-content-between w-100">
                <div class="config-title-inline">
                    <h4 class="font-weight-600 color-blue-dark mb-0">Inventaire des lits</h4>
                </div>
                <div class="d-flex align-items-center">
                  <div class="search-wrapper mr-3">
                    <input 
                      @input="debouncedSearch(q)" 
                      type="text" 
                      v-model="q" 
                      class="form-control config-search-input" 
                      placeholder="Rechercher un lit..."
                    >
                    <i class="mdi mdi-magnify search-icon"></i>
                  </div>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm btn-new-config"
                    data-toggle="modal" 
                    data-target="#addBedModal"
                    @click="clearData"
                  >
                    <i class="mdi mdi-plus-circle mr-1"></i>
                    Nouveau Lit
                  </button>
                </div>
              </div>
            </div>

            <div class="table-responsive config-table-wrap">
              <table class="table table-bordered table-hover mb-0">
                <thead>
                  <tr class="config-table-head-row">
                    <th class="px-2 py-3" style="width: 50px;">#</th>
                    <th class="px-2 py-3" style="width: 120px;">NOM / CODE</th>
                    <th class="px-2 py-3">SALLE</th>
                    <th class="px-2 py-3">SERVICE</th>
                    <th class="px-2 py-3 text-center" style="width: 150px;">ÉTAT</th>
                    <th class="px-2 py-3 text-right" style="width: 100px;">ACTIONS</th>
                  </tr>
                </thead>
                <tbody class="config-table-body">
                  <tr v-if="isLoading || searchLoading">
                    <td colspan="6" class="text-center p-5">
                      <div class="spinner-border text-primary" role="status">
                        <span class="sr-only">Chargement...</span>
                      </div>
                    </td>
                  </tr>
                  <tr v-else-if="filteredBeds.length === 0">
                    <td colspan="6" class="text-center p-5">
                      <div class="text-muted">
                        <i class="mdi mdi-alert-circle-outline mdi-24px mb-2"></i>
                        <p>Aucun lit trouvé</p>
                      </div>
                    </td>
                  </tr>
                  <tr v-else v-for="(bed, index) in paginatedBeds" :key="bed.uuid">
                    <td class="px-2 py-3 font-weight-600 text-muted">{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                    <td class="px-2 py-3">
                      <div class="d-flex align-items-center">
                        <div class="config-item-icon mr-3" style="background-color: #f0fdf4;">
                          <i class="mdi mdi-bed color-blue-dark"></i>
                        </div>
                        <span class="font-weight-600 color-blue-dark">{{ bed.name || 'N/A' }}</span>
                      </div>
                    </td>
                    <td class="px-2 py-3">
                      <span class="font-weight-600 color-blue-dark">
                        {{ bed.room ? bed.room.name : 'Non assigné' }}
                      </span>
                    </td>
                    <td class="px-2 py-3">
                      <span class="badge badge-soft-gray px-3 py-2 text-uppercase font-weight-600">
                        {{ bed.room && bed.room.service ? bed.room.service.name : 'N/A' }}
                      </span>
                    </td>
                    <td class="px-2 py-3 text-center">
                      <span v-if="bed.state === 'free'" class="badge rounded-pill px-3 py-1 font-weight-600 badge-soft-success">
                        <i class="mdi mdi-check-circle-outline mr-1"></i> Libre
                      </span>
                      <span v-else class="badge rounded-pill px-3 py-1 font-weight-600 badge-soft-danger">
                        <i class="mdi mdi-account-lock mr-1"></i> Occupé
                      </span>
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
                          <a @click="openUpdateModal(bed.uuid)" 
                            class="dropdown-item"
                            data-toggle="modal" data-target="#updateBedModal">
                            <i class="mdi mdi-pencil text-primary"></i>
                            <span>Modifier</span>
                          </a>
                          <hr class="m-1" />
                          <a @click="supprimer(getBedIndex(bed))" class="dropdown-item text-danger">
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
                  Affichage de <strong>{{ ((currentPage - 1) * pageSize) + 1 }}</strong> à <strong>{{ Math.min(currentPage * pageSize, filteredBeds.length) }}</strong> 
                  sur <strong>{{ filteredBeds.length }}</strong> lits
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
    <div class="modal fade" id="addBedModal" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg w-100">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-plus-box mr-2"></i> Nouveau Lit
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="createBed">
              <div class="form-group mb-4">
                <label class="config-form-label">DÉSIGNATION / CODE DU LIT <span class="text-danger">*</span></label>
                <input
                  v-model="bed.name"
                  type="text"
                  class="form-control config-input"
                  :class="{ 'is-invalid': formErrors.bed.name.haveError }"
                  placeholder="Ex: LIT-001"
                  required
                />
                <div class="invalid-feedback" v-if="formErrors.bed.name.haveError">
                  {{ formErrors.bed.name.message }}
                </div>
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">SALLE D'AFFECTATION <span class="text-danger">*</span></label>
                <select
                  v-model="bed.room_id"
                  class="form-control config-input custom-select-ui"
                  :class="{ 'is-invalid': formErrors.bed.room_id.haveError }"
                  required
                >
                  <option value="null" disabled>Sélectionner une salle</option>
                  <option v-for="room in rooms" :key="room.uuid" :value="room.uuid">
                    {{ room.name }}
                  </option>
                </select>
                <div class="invalid-feedback" v-if="formErrors.bed.room_id.haveError">
                  {{ formErrors.bed.room_id.message }}
                </div>
              </div>

              <div class="config-modal-footer px-0 pb-0 border-top-0 mt-4">
                <button type="button" class="btn btn-outline-secondary px-4 mr-2" data-dismiss="modal" @click="clearData">Annuler</button>
                <button type="submit" class="btn btn-primary px-5 btn-new-config">
                  <span v-if="isCreating" class="spinner-border spinner-border-sm mr-2" role="status"></span>
                  Ajouter le lit
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Modifier -->
    <div class="modal fade" id="updateBedModal" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg w-100">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-pencil-box mr-2"></i> Modification du Lit
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="updateBed">
              <div class="form-group mb-4">
                <label class="config-form-label">DÉSIGNATION / CODE DU LIT <span class="text-danger">*</span></label>
                <input
                  v-model="bed.name"
                  type="text"
                  class="form-control config-input"
                  :class="{ 'is-invalid': formErrors.bed.name.haveError }"
                  required
                />
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">SALLE D'AFFECTATION <span class="text-danger">*</span></label>
                <select
                  v-model="bed.room_id"
                  class="form-control config-input custom-select-ui"
                  required
                >
                  <option v-for="room in rooms" :key="room.uuid" :value="room.uuid">
                    {{ room.name }}
                  </option>
                </select>
              </div>

              <div class="config-modal-footer px-0 pb-0 border-top-0 mt-4">
                <button type="button" class="btn btn-outline-secondary px-4 mr-2" data-dismiss="modal" @click="clearData">Annuler</button>
                <button type="submit" class="btn btn-primary px-5 btn-new-config">
                  <span v-if="isUpdating" class="spinner-border spinner-border-sm mr-2" role="status"></span>
                  Enregistrer
                </button>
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
import { bedService } from "@/_services";
import { roomService } from "@/_services";
import { debounceSearch } from "@/_services/debounce.service";
import axios from "axios";
import { POSITION } from "vue-toastification";

export default {
  name: "list-bed",
  data() {
    return {
      isLoading: true,
      searchLoading: false,
      isCreating: false,
      isUpdating: false,
      q: "",
      patients: {},
      patient_id: null,
      rooms: [],
      beds: [],
      bed: {
        name: "",
        room_id: null,
      },
      formErrors: { 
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
      // OPTIMISATION: Contrôleurs pour annuler les requêtes obsolètes
      currentRequest: null,
      currentSearchRequest: null,
      debouncedSearch: null,
      // Pagination
      currentPage: 1,
      pageSize: 10,
    };
  },
  computed: {
    // OPTIMISATION: Filtrer les lits en fonction de la recherche
    filteredBeds() {
      if (!this.q || this.q.trim() === "") {
        return this.beds;
      }
      const query = this.q.toLowerCase().trim();
      return this.beds.filter(bed => {
        const code = (bed.code || '').toLowerCase();
        const name = (bed.name || '').toLowerCase();
        const roomName = (bed.room && bed.room.name ? bed.room.name : '').toLowerCase();
        return code.includes(query) || name.includes(query) || roomName.includes(query);
      });
    },
    totalPages() {
      return Math.ceil(this.filteredBeds.length / this.pageSize);
    },
    paginatedBeds() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.filteredBeds.slice(start, end);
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
  },
  mounted() {
    // OPTIMISATION: Charger les lits avec loading state
    this.loadBeds();
    
    // OPTIMISATION: Debounce pour la recherche
    this.debouncedSearch = debounceSearch((query) => {
      this.searchBeds(query);
    }, 300);
  },
  
  beforeUnmount() {
    // OPTIMISATION: Nettoyer les requêtes en cours lors du démontage
    if (this.currentRequest) {
      this.currentRequest.cancel && this.currentRequest.cancel();
    }
    if (this.currentSearchRequest) {
      this.currentSearchRequest.cancel && this.currentSearchRequest.cancel();
    }
  },
  methods: {
    // OPTIMISATION: Méthode séparée pour le chargement initial
    async loadBeds() {
      // OPTIMISATION: Annuler la requête précédente si elle existe
      if (this.currentRequest) {
        this.currentRequest.cancel && this.currentRequest.cancel('Request cancelled');
      }
      
      this.isLoading = true;
      
      try {
        // Charger les salles et les lits en parallèle
        const CancelToken = axios.CancelToken;
        const source = CancelToken.source();
        this.currentRequest = source;
        
        const [roomsRes, bedsRes] = await Promise.all([
          roomService.getAllRooms().catch(err => {
            // Ignorer les erreurs d'annulation
            if (axios.isCancel(err)) {
              return null;
            }
            console.error("Erreur chargement salles:", err);
            // Ne pas afficher d'erreur pour les salles, juste logger
            return null;
          }),
          bedService.getAllBeds({ cancelToken: source.token }).catch(err => {
            // Ignorer les erreurs d'annulation
            if (axios.isCancel(err)) {
              return { data: { data: [] } };
            }
            
            // Logger toutes les erreurs pour débogage
            console.error("Erreur chargement lits - Détails:", {
              message: err.message,
              response: err.response ? {
                status: err.response.status,
                statusText: err.response.statusText,
                data: err.response.data
              } : 'Pas de réponse',
              request: err.request ? 'Requête envoyée' : 'Pas de requête'
            });
            
            // Ne pas afficher d'erreur toast automatiquement
            // Seulement pour les erreurs critiques
            if (err.response) {
              const status = err.response.status;
              const errorData = err.response.data;
              
              if (status >= 500) {
                // Erreur serveur - afficher un message plus détaillé
                const errorMessage = errorData && errorData.data && errorData.data.message 
                  ? errorData.data.message 
                  : errorData && errorData.message 
                    ? errorData.message 
                    : "Erreur serveur lors du chargement des lits";
                
                this.$toast.error(errorMessage, {
                  position: POSITION.TOP_RIGHT,
                  timeout: 5000,
                });
              } else if (status === 401 || status === 403) {
                this.$toast.error("Vous n'avez pas les permissions nécessaires", {
                  position: POSITION.TOP_RIGHT,
                  timeout: 3000,
                });
              } else if (status === 404) {
                // 404 peut être normal si aucun lit n'existe encore
                // Ne pas afficher d'erreur, juste retourner une liste vide
                return { data: { data: [] } };
              } else {
                // Autres erreurs (400, 422, etc.) - logger mais ne pas afficher
                console.warn("Erreur non critique lors du chargement des lits:", status, errorData);
                return { data: { data: [] } };
              }
              // Retourner une structure vide pour éviter les erreurs
              return { data: { data: [] } };
            } else if (!err.response) {
              // Erreur réseau - seulement si ce n'est pas une annulation
              this.$toast.error("Erreur de connexion. Vérifiez votre connexion internet.", {
                position: POSITION.TOP_RIGHT,
                timeout: 3000,
              });
              return { data: { data: [] } };
            }
            return { data: { data: [] } };
          })
        ]);

        // Vérifier que les réponses sont valides pour les salles
        if (roomsRes && roomsRes.data) {
          // Gérer différentes structures de réponse
          if (Array.isArray(roomsRes.data)) {
            this.rooms = roomsRes.data;
          } else if (roomsRes.data.data && Array.isArray(roomsRes.data.data)) {
            this.rooms = roomsRes.data.data;
          } else {
            this.rooms = [];
          }
        } else {
          this.rooms = [];
        }
        
        // Vérifier que les réponses sont valides pour les lits
        // DEBUG: Logger la structure complète de la réponse
        console.log("DEBUG - Structure complète de bedsRes:", bedsRes);
        console.log("DEBUG - bedsRes.data:", bedsRes && bedsRes.data);
        
        if (bedsRes && bedsRes.data) {
          // Structure Laravel ResourceCollection avec reponse_json_transform:
          // bedsRes = { data: { data: [...], current_page, ... } }
          // Donc bedsRes.data.data contient le tableau de lits
          
          let bedsArray = null;
          
          // Cas 1: bedsRes.data est directement un tableau
          if (Array.isArray(bedsRes.data)) {
            bedsArray = bedsRes.data;
            console.log("DEBUG - Cas 1: bedsRes.data est un tableau, longueur:", bedsArray.length);
          }
          // Cas 2: bedsRes.data.data existe et est un tableau (structure paginée)
          else if (bedsRes.data.data && Array.isArray(bedsRes.data.data)) {
            bedsArray = bedsRes.data.data;
            console.log("DEBUG - Cas 2: bedsRes.data.data est un tableau, longueur:", bedsArray.length);
          }
          // Cas 3: Structure triple imbriquée (peu probable mais possible)
          else if (bedsRes.data.data && bedsRes.data.data.data && Array.isArray(bedsRes.data.data.data)) {
            bedsArray = bedsRes.data.data.data;
            console.log("DEBUG - Cas 3: bedsRes.data.data.data est un tableau, longueur:", bedsArray.length);
          }
          
          if (bedsArray) {
            this.beds = bedsArray;
            console.log("DEBUG - Lits assignés avec succès, nombre:", this.beds.length);
          } else {
            console.warn("DEBUG - Aucun tableau de lits trouvé dans la structure de réponse");
            this.beds = [];
          }
        } else if (bedsRes === null) {
          // Si la requête a échoué mais qu'on a catch l'erreur, initialiser à vide
          console.warn("DEBUG - bedsRes est null");
          this.beds = [];
        } else {
          console.warn("DEBUG - bedsRes ou bedsRes.data est undefined");
          this.beds = [];
        }
        
      } catch (error) {
        // Ignorer les erreurs d'annulation
        if (axios.isCancel(error)) {
          return;
        }
        console.error("Erreur lors de l'initialisation:", error);
        this.beds = [];
        this.rooms = [];
        
        // Afficher un message d'erreur seulement pour les erreurs critiques
        if (error.response && error.response.status >= 500) {
          this.$toast.error("Erreur serveur lors du chargement des données", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
          });
        }
      } finally {
        this.isLoading = false;
      }
    },
    
    // OPTIMISATION: Recherche avec debounce et loading state
    async searchBeds(query) {
      // Si la recherche est vide, recharger tous les lits
      if (!query || typeof query !== 'string' || query.trim() === "") {
        this.loadBeds();
        return;
      }
      
      // OPTIMISATION: Annuler la requête de recherche précédente
      if (this.currentSearchRequest) {
        this.currentSearchRequest.cancel && this.currentSearchRequest.cancel('Search cancelled');
      }
      
      this.searchLoading = true;
      
      try {
        const CancelToken = axios.CancelToken;
        const source = CancelToken.source();
        this.currentSearchRequest = source;
        
        // La recherche se fait côté client via computed filteredBeds
        // Pas besoin d'appel API supplémentaire
        await new Promise(resolve => setTimeout(resolve, 100)); // Petit délai pour UX
      } catch (error) {
        if (axios.isCancel(error)) {
          return;
        }
        console.error("Erreur lors de la recherche:", error);
      } finally {
        this.searchLoading = false;
      }
    },
    
    async refreshBeds(){
      await this.loadBeds();
    },
    clearBedData(){
      this.bed = {
        name: "",
        room_id: null,
      };
    },
    async preparingForBedUpdate(uuid){
      try {
        this.clearBedError();
        const res = await bedService.getBed(uuid);
        
        if (res && res.data && res.data.data) {
          this.bed = {
            name: res.data.data.name || "",
            room_id: res.data.data.room ? res.data.data.room.uuid : null,
            uuid: uuid
          };
        } else {
          this.$toast.error("Impossible de charger les données du lit", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
          });
        }
      } catch (error) {
        console.error("Erreur lors du chargement du lit:", error);
        const errorMessage = error.response && error.response.data && error.response.data.data && error.response.data.data.message
          ? error.response.data.data.message
          : "Erreur lors du chargement des données du lit";
        
        this.$toast.error(errorMessage, {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
        });
      }
    },
    clearBedError(){
      this.formErrors = { 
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
      };
    },
    clearData(){
      this.clearBedData();
      this.clearBedError();
    },
    openAddModal(){
      // S'assurer que les salles sont chargées
      if (this.rooms.length === 0) {
        this.$toast.warning("Chargement des salles en cours...", {
          position: POSITION.TOP_RIGHT,
          timeout: 2000,
        });
        // Recharger les salles si nécessaire
        roomService.getAllRooms().then((res) => {
          if (res && res.data) {
            if (Array.isArray(res.data)) {
              this.rooms = res.data;
            } else if (res.data.data && Array.isArray(res.data.data)) {
              this.rooms = res.data.data;
            }
          }
          this.clearData();
          this.$nextTick(() => {
            $('#addBedModal').modal('show');
          });
        }).catch(() => {
          this.$toast.error("Erreur lors du chargement des salles", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
          });
        });
      } else {
        this.clearData();
        this.$nextTick(() => {
          $('#addBedModal').modal('show');
        });
      }
    },
    async openUpdateModal(uuid){
      await this.preparingForBedUpdate(uuid);
      this.$nextTick(() => {
        $('#updateBedModal').modal('show');
      });
    },
    createBed()
    {
      this.clearBedError();
      if (!this.bed.name || this.bed.name.trim() === "") {
        this.formErrors.bed.name.message = 'Veuillez entrer la désignation.';
        this.formErrors.bed.name.haveError = true;
        return;
      }
      if (!this.bed.room_id || this.bed.room_id === "" || this.bed.room_id === "null") {
        this.formErrors.bed.room_id.message = 'Veuillez sélectionner une salle.';
        this.formErrors.bed.room_id.haveError = true;
        return;
      }

      this.isCreating = true;

      bedService
      .addBed(this.bed)
      .then(async (response) => {
        //Reset form field and errors
        this.clearData();
        
        // Close the "Add Bed" modal first
        $('#addBedModal').modal('hide');
        
        // Attendre un peu pour que le modal se ferme complètement
        await this.$nextTick();
        
        // Rafraîchir la liste des lits après la création
        // Utiliser loadBeds directement pour forcer le rechargement
        await this.loadBeds();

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
        try {
          this.formErrors.bed.name.message = error.response.data.errors.name[0];
          this.formErrors.bed.name.haveError = true;
        } 
        catch (error) {}

        try {
          this.formErrors.bed.room_id.message = error.response.data.errors.room_id[0];
          this.formErrors.bed.room_id.haveError = true;
        } 
        catch (error) {}

        try {
          const errorMessage = error.response && error.response.data && error.response.data.data && error.response.data.data.message
            ? error.response.data.data.message
            : "Une erreur est survenue lors de l'ajout du lit.";
          
          this.$toast.error(errorMessage, {
            position: POSITION.TOP_RIGHT,
            timeout: 5000,
            bodyStyle: {
              borderRadius: "10px",
              backgroundColor: "#ff0000",
              color: "#fff",
              fontWeight: "bold",
            },
          });
        } 
        catch (error) {}
      })
      .finally(() => {
        this.isCreating = false;
      });
    },
    updateBed() {
      this.clearBedError();
      if (!this.bed.name || this.bed.name.trim() === "") {
        this.formErrors.bed.name.message = 'Veuillez entrer la désignation.';
        this.formErrors.bed.name.haveError = true;
        return;
      }
      if (!this.bed.room_id || this.bed.room_id === "" || this.bed.room_id === "null") {
        this.formErrors.bed.room_id.message = 'Veuillez sélectionner une salle.';
        this.formErrors.bed.room_id.haveError = true;
        return;
      }

      this.isUpdating = true;

      bedService
      .updateBed(this.bed)
      .then(async (response) => {
        //Reset form field and errors
        this.clearData();
        
        // Close the "Update Bed" modal first
        $('#updateBedModal').modal('hide');
        
        // Attendre un peu pour que le modal se ferme complètement
        await this.$nextTick();
        
        // Rafraîchir la liste des lits après la modification
        // Utiliser loadBeds directement pour forcer le rechargement
        await this.loadBeds();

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
        console.log(error)
        try {
          this.formErrors.bed.name.message = error.response.data.errors.name[0];
          this.formErrors.bed.name.haveError = true;
        } 
        catch (error) {}

        try {
          this.formErrors.bed.room_id.message = error.response.data.errors.room_id[0];
          this.formErrors.bed.room_id.haveError = true;
        } 
        catch (error) {}

        try {
          const errorMessage = error.response && error.response.data && error.response.data.data && error.response.data.data.message
            ? error.response.data.data.message
            : "Une erreur est survenue lors de la modification du lit.";
          
          this.$toast.error(errorMessage, {
            position: POSITION.TOP_RIGHT,
            timeout: 5000,
            bodyStyle: {
              borderRadius: "10px",
              backgroundColor: "#ff0000",
              color: "#fff",
              fontWeight: "bold",
            },
          });
        } 
        catch (error) {}
      })
      .finally(() => {
        this.isUpdating = false;
      });
    },
    getBedIndex(bed) {
      return this.filteredBeds.findIndex(b => b.uuid === bed.uuid);
    },
    supprimer(index) {
      const bed = this.filteredBeds[index];
      if (!bed) return;

      this.$swal({
        title: "Êtes-vous sûr ?",
        text: `Voulez-vous vraiment supprimer le lit : ${bed.name || 'ce lit'} ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer !",
        cancelButtonText: "Annuler",
      }).then(async (result) => {
        if (result.isConfirmed || result.value) {
          try {
            const res = await bedService.deleteBed(bed.uuid);
            await this.loadBeds();
            this.$toast.success(res.data?.data?.message || "Lit supprimé avec succès", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
              bodyStyle: { borderRadius: "10px", backgroundColor: "#f0f0f0", color: "#333", fontWeight: "bold" },
            });
          } catch (err) {
            const errorMessage = err.response?.data?.data?.message || "Erreur lors de la suppression du lit";
            this.$toast.error(errorMessage, {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
            });
          }
        }
      });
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

.config-title-inline h4 {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 300px;
}

.config-search-input {
  border-radius: 999px;
  padding: 0.5rem 1.25rem 0.5rem 2.5rem;
  border: 1px solid #e2e8f0;
  min-width: 300px;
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

/* Responsive mobile */
@media (max-width: 768px) {
  .config-toolbar-row {
    flex-direction: column;
    align-items: stretch !important;
    gap: 0.75rem;
  }
  .config-title-inline h4 {
    white-space: normal;
    max-width: 100%;
    font-size: 1.1rem;
    text-align: center;
  }
  .config-search-input {
    min-width: unset;
    width: 100%;
  }
  .search-wrapper {
    margin-right: 0 !important;
    margin-bottom: 0.5rem;
  }
  .btn-new-config {
    width: 100%;
    text-align: center;
  }
  .d-flex.align-items-center {
    flex-direction: column;
  }
  /* Cacher colonnes moins importantes sur mobile */
  .config-table-head-row th:nth-child(4),
  .config-table-body td:nth-child(4) {
    display: none;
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
}

.btn-new-config:hover {
  background-color: #022a8a;
  box-shadow: 0 4px 12px rgba(1, 28, 97, 0.2);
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

.config-item-icon {
  width: 36px;
  height: 36px;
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
  min-width: 200px;
  padding: 0.5rem 0;
  border-radius: 0.6rem;
  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.25);
  border: 1px solid rgba(148, 163, 184, 0.3);
}

.config-action-menu .dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  padding: 0.6rem 1rem;
}

.badge-soft-success { background-color: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
.badge-soft-danger { background-color: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
.badge-soft-gray { background-color: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }

.color-blue-dark { color: #011c61; }
.font-weight-600 { font-weight: 600; }

.config-modal { background: white; border-radius: 1rem; }
.config-modal-header {
  padding: 1.25rem 1.5rem;
  background: linear-gradient(135deg, #011c61 0%, #022a8a 100%);
  color: white;
  border-radius: 1rem 1rem 0 0;
}
.config-modal-title { margin: 0; font-weight: 600; }
.config-form-label { font-weight: 600; font-size: 0.75rem; color: #64748b; text-transform: uppercase; margin-bottom: 0.5rem; display: block; }
.config-input { border-radius: 0.5rem; border: 1px solid #e2e8f0; padding: 0.6rem 0.75rem; font-weight: 500;}
.config-input:focus { border-color: #011c61; box-shadow: 0 0 0 3px rgba(1, 28, 97, 0.1); }

.pagination .page-link { border-radius: 8px; margin: 0 3px; color: #011c61; }
.pagination .page-item.active .page-link { background-color: #011c61; border-color: #011c61; }

.modal { z-index: 9999 !important; }
.modal-backdrop { z-index: 9998 !important; }
.modal-dialog { z-index: 10000 !important; margin-top: 100px !important; }

.custom-select-ui {
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 16px 12px;
}
</style>

<style>
/* Thème MedKey global fixes */
.dropdown-item:hover { background-color: #f8f9fa !important; color: #011c61 !important; }
</style>
