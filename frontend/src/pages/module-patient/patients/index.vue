<template>
  <section class="container-scroller patients-list-page">

    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page : bandeau moderne et rassurant -->
        <h3
          v-once
          class="patients-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3"
        >
          <div class="patients-list-title-main">
            <span class="patients-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-account-group-outline"></i>
            </span>
            <div class="patients-list-title-text">
              <span class="patients-list-title-label">
                Liste des patients
              </span>
              <span class="patients-list-title-subtitle">
                Consultez et gérez les dossiers patients en toute sérénité.
              </span>
            </div>
          </div>
        </h3>

        <div class="card patients-card-shell">

          <div class="card-body patients-card-body">
            <!-- Barre d’outils responsive -->
            <div class="patients-toolbar mb-3 mb-sm-4">
              <div class="patients-toolbar-row">
                <router-link to="/patients/create" class="btn-new-patient-wrap">
                  <button
                    class="btn btn-primary btn-sm w-100 w-sm-auto btn-new-patient"
                    type="button"
                  >
                    Nouveau patient
                  </button>
                </router-link>
                <div class="patients-search-wrap">
                  <input
                    @input="debouncedSearch(q)"
                    type="text"
                    v-model="q"
                    class="form-control rounded-pill py-2 py-sm-3"
                    placeholder="Rechercher un patient ..."
                    aria-label="Rechercher un patient"
                  />
                </div>
                <div class="patients-status-filter-wrap">
                  <div class="btn-group btn-group-sm" role="group" aria-label="Filtre de statut des patients">
                    <button
                      type="button"
                      class="btn btn-light"
                      :class="{ 'active-status-filter': filterStatus === 'active' }"
                      @click="changeStatusFilter('active')"
                    >
                      Actifs
                    </button>
                    <button
                      type="button"
                      class="btn btn-light"
                      :class="{ 'active-status-filter': filterStatus === 'inactive' }"
                      @click="changeStatusFilter('inactive')"
                    >
                      Inactifs
                    </button>
                    <button
                      type="button"
                      class="btn btn-light d-none d-sm-inline-block"
                      :class="{ 'active-status-filter': filterStatus === 'all' }"
                      @click="changeStatusFilter('all')"
                    >
                      Tous
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Résumé discret de la liste -->
            <div
              class="patients-summary mb-3 mb-sm-4"
              v-if="!loading && !searchLoading"
            >
              <p class="patients-summary-text mb-0">
                <span class="patients-summary-count">
                  {{ pagination.total }}
                </span>
                {{ pagination.total > 1 ? 'patients' : 'patient' }} au total
                <span v-if="q" class="patients-summary-filter">
                  • filtre actif : « {{ q }} »
                </span>
              </p>
            </div>

            <!-- Skeleton loaders (desktop) -->
            <div v-if="loading || searchLoading" class="table-responsive d-none d-md-block" style="min-height:200px">
              <table class="table table-bordered table-hover">
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>IPP</th>
                    <th>Nom</th>
                    <th>Prénom(s)</th>
                    <th>Age</th>
                    <th>Téléphone</th>
                    <th>Adresse</th>
                    <th>Sexe</th>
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
                    <td><div class="skeleton-loader"></div></td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <!-- Skeleton loaders (mobile cartes) -->
            <div v-if="loading || searchLoading" class="d-md-none patients-cards-skeleton">
              <div v-for="n in 5" :key="`sk-${n}`" class="patient-card-skeleton mb-2"></div>
            </div>

            <!-- Tableau : visible à partir de md -->
            <div
              v-show="!loading && !searchLoading"
              class="table-responsive d-none d-md-block patients-table-wrap"
              style="min-height:200px"
            >
              <table id="order-listing" ref="myTable" class="table table-bordered table-hover mb-0">
                <thead>
                  <tr class="patients-table-head-row">
                    <th>#</th>
                    <th>IPP</th>
                    <th>Nom</th>
                    <th>Prénom(s)</th>
                    <th>Age</th>
                    <th>Téléphone</th>
                    <th>Adresse</th>
                    <th>Sexe</th>
                    <th class="text-center action-th">Actions</th>
                  </tr>
                </thead>
                <tbody class="patients-table-body">
                  <tr v-if="patients.length === 0 && !loading && !searchLoading">
                    <td colspan="9" class="text-center p-4">
                      <p class="text-muted">Aucun patient trouvé</p>
                    </td>
                  </tr>
                  <!-- OPTIMISATION: Utiliser :key unique pour meilleure performance du rendu -->
                  <tr v-for="(patient, index) in patients" 
                      :key="`patient-${patient.uuid || index}`"
                      :class="{'patient-row-inactive': patient.is_active === false}">
                    <td>
                      {{ index + 1 + (pagination.current_page - 1) * pagination.per_page }}
                      <span
                        v-if="patient.is_active === false"
                        class="badge badge-pill badge-secondary ml-1 patient-status-badge"
                      >
                        Inactif
                      </span>
                    </td>
                    <td>{{ patient.ipp }}</td>
                    <td style="text-transform: uppercase">
                      {{ patient.lastname }}
                    </td>
                    <td style="text-transform: capitalize">
                      {{ patient.firstname }}
                    </td>
                    <td>{{ patient.age }}</td>
                    <td>{{ patient.phone }}</td>
                    <td>{{ patient.maison }}</td>
                    <td>{{ patient.gender }}</td>

                    <td class="patients-action-cell">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light medkey-action-toggle no-caret"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                          v-b-tooltip.hover
                          title="Actions disponibles"
                        >
                          <i class="mdi mdi-dots-vertical" aria-hidden="true"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-right action-button-div patients-action-menu" aria-labelledby="btnGroupDrop1">
                          <a @click="detail(patient.uuid)" class="dropdown-item">
                            <i class="mdi mdi-eye menu-icon text-primary"></i>
                            <span>Détail patient</span>
                          </a>
                          <!-- <a class="dropdown-item" href="#">
                            <i class="fa fa-arrows-h" aria-hidden="true"></i> Historique des venues
                          </a> -->
                          <!-- <a class="dropdown-item" href="/payement/create">
                            <i class="fa fa-usd text-warning" aria-hidden="true"></i>
                            <span>Facture &amp; Paiement</span>
                          </a> -->

                          <!-- <hr class="m-1" /> -->

                          <!-- <a class="dropdown-item" href="#">
                            <i class="fa fa-umbrella" aria-hidden="true"></i>Assurances
                          </a> -->
                          <a
                            @click="dme(patient.uuid)"
                            class="dropdown-item"
                            v-b-tooltip.hover
                            title="Ouvrir le Dossier Médical Électronique"
                          >
                            <i class="mdi mdi-folder-account text-success"></i>
                            <span>Dossier médical</span>
                          </a>
                          <hr class="m-1" />
                          <a
                            @click.prevent="admit(patient.uuid)"
                            class="dropdown-item"
                            v-b-tooltip.hover
                            title="Procéder à l'admission du patient"
                          >
                            <i class="mdi mdi-hospital-marker text-info"></i>
                            <span>Admission</span>
                          </a>
                          
                          <a
                            @click="update(patient.uuid)"
                            size="sm"
                            v-b-tooltip.hover
                            title="Modifier"
                            class="dropdown-item"
                          >
                            <i class="mdi mdi-pencil text-warning" aria-hidden="true"></i>
                            <span>Modifier</span>
                          </a>
                          <a
                            v-if="patient.is_active !== false"
                            @click="toggleActive(index, patient)"
                            class="dropdown-item text-warning"
                            v-b-tooltip.hover
                            title="Désactiver ce patient"
                          >
                            <i class="mdi mdi-account-off-outline"></i>
                            <span>Désactiver</span>
                          </a>
                          <a
                            v-else
                            @click="toggleActive(index, patient)"
                            class="dropdown-item text-success"
                            v-b-tooltip.hover
                            title="Réactiver ce patient"
                          >
                            <i class="mdi mdi-account-check-outline"></i>
                            <span>Réactiver</span>
                          </a>
                        </div>
                      </div>                 
                    </td>
                  </tr>
                  <tr v-if="result"><td colspan="8"></td></tr>
                </tbody>
              </table>
            </div>

            <!-- Vue cartes : visible uniquement sur mobile / tablette -->
            <div v-show="!loading && !searchLoading" class="d-md-none patients-cards">
              <p v-if="patients.length === 0" class="text-muted text-center p-4 mb-0">Aucun patient trouvé</p>
              <div
                v-for="(patient, index) in patients"
                :key="`card-${patient.uuid || index}`"
                class="patient-card"
              >
                <div class="patient-card-main">
                  <div class="patient-card-header">
                    <span class="patient-card-name">{{ patient.lastname }} {{ patient.firstname }}</span>
                    <span class="patient-card-ipp">IPP {{ patient.ipp }}</span>
                  </div>
                  <div class="patient-card-details">
                    <span v-if="patient.age" class="detail-item"><i class="mdi mdi-calendar"></i> {{ patient.age }} ans</span>
                    <span v-if="patient.phone" class="detail-item"><i class="mdi mdi-phone"></i> {{ patient.phone }}</span>
                    <span v-if="patient.gender" class="detail-item"><i class="mdi mdi-gender-male-female"></i> {{ patient.gender }}</span>
                    <span v-if="patient.maison" class="detail-item detail-address"><i class="mdi mdi-map-marker"></i> {{ patient.maison }}</span>
                  </div>
                </div>
                <div class="patient-card-actions">
                  <div class="btn-group btn-group-sm dropdown">
                    <button
                      type="button"
                      class="btn btn-light btn-sm dropdown-toggle"
                      data-toggle="dropdown"
                      aria-haspopup="true"
                      aria-expanded="false"
                      title="Actions"
                    >
                      <i class="fa fa-ellipsis-v"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-right" aria-labelledby="dropdownMenuButton">
                      <a @click="detail(patient.uuid)" class="dropdown-item" href="javascript:;"><i class="mdi mdi-eye text-primary"></i> Détail</a>
                      <a class="dropdown-item" href="/payement/create"><i class="fa fa-usd text-warning"></i> Facture & Paiement</a>
                      <a @click="dme(patient.uuid)" class="dropdown-item" href="javascript:;"><i class="mdi mdi-folder-account text-success"></i> DME</a>
                      <a @click.prevent="admit(patient.uuid)" class="dropdown-item" href="javascript:;"><i class="mdi mdi-hospital-marker text-info"></i> Admission</a>
                      <a @click="update(patient.uuid)" class="dropdown-item" href="javascript:;"><i class="fa fa-pencil-square-o"></i> Modifier</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pagination moderne -->
            <div class="patients-pagination-footer mt-4" v-if="pagination.last_page > 1">
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                <div class="patients-pagination-info text-muted small order-2 order-md-1">
                  Affichage de <span class="font-weight-bold">{{ pagination.from || 0 }}</span> à <span class="font-weight-bold">{{ pagination.to || 0 }}</span> sur <span class="font-weight-bold">{{ pagination.total || 0 }}</span> patients
                </div>
                <div class="patients-pagination-nav order-1 order-md-2">
                  <b-pagination
                    v-model="pagination.current_page"
                    :total-rows="pagination.total"
                    :per-page="pagination.per_page"
                    @change="handlePageChange"
                    align="center"
                    class="mb-0 custom-medkey-pagination"
                  ></b-pagination>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<script>
import $ from "jquery";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.js"; // tres important pour le modal
import "../../../../node_modules/bootstrap/dist/js/bootstrap.min.js"; // tres important pour le modal
import { patientService } from "@/_services";
import { debounceSearch } from "@/_services/debounce.service";
import cacheService from "@/_services/cache.service";
import axios from "@/_services/caller.services";
  // import { paysService } from "@/_services";

  export default {
    name: "patients",
    data() {
      return {
        patients: [],
        deleteIndex: null,
        deleteName: "",
        table: null,
        q:"",
        loading: false,
        searchLoading: false,
        // OPTIMISATION: Contrôleurs pour annuler les requêtes obsolètes
        currentRequest: null,
        currentSearchRequest: null,
        debouncedSearch: null,
        result: false,
        lastname: "",
        firstname: "",
        age: "",
        date_birth: "",
        maison: "",
        // pays_id: "",
        // departement_id: "",
        // commune_id: "",
        // arrondissement_id: "",
        // quartier_id: "",
        phone: "",
        email: "",
        whatsapp: "",
        profession: "",
        gender: "",
        emergency_contac: "",
        autre: "",
        ipp: "",
        // id: "",
        uuid: "",
        // nom, prenom, age, adresse, telephone, email, whatsapp, profession, sexe, urgencecontact, autre,
        filterStatus: "active",
        // Pagination
        pagination: {
          current_page: 1,
          last_page: 1,
          per_page: 20,
          total: 0,
          from: 0,
          to: 0
        },
      };
    },
    mounted() {
      // OPTIMISATION: Charger les patients avec loading state
      this.loadPatients();
      
      // OPTIMISATION: Debounce réduit à 300ms pour meilleure réactivité
      this.debouncedSearch = debounceSearch((query) => {
        this.fetchPatient(query);
      }, 300); // 300ms de délai (optimisé)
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
    activated() {
      // Recharger les patients lorsqu'on revient sur la page (pour contourner keep-alive)
      this.loadPatients();
    },
    watch: {
      '$route'(to, from) {
        // Recharger si on navigue vers cette page
        if (to.name === 'patients' || to.path.includes('/patients/list')) {
          this.loadPatients();
        }
      }
    },
    methods: {
      // OPTIMISATION: Méthode séparée pour le chargement initial avec cache
      loadPatients(page = 1) {
        this.pagination.current_page = page;
        
        // OPTIMISATION: Annuler la requête précédente si elle existe
        if (this.currentRequest) {
          this.currentRequest.cancel && this.currentRequest.cancel('Request cancelled');
        }
        
        // OPTIMISATION: Essayer de récupérer depuis le cache d'abord (AFFICHAGE IMMÉDIAT)
        const cached = cacheService.get('/patients', { 
          per_page: this.pagination.per_page, 
          status: this.filterStatus,
          page: this.pagination.current_page 
        });
        if (cached !== null && cached.data && Array.isArray(cached.data)) {
          console.log('[Cache] Affichage immédiat des données en cache');
          this.patients = cached.data;
          if (cached.pagination) {
            this.pagination = cached.pagination;
          }
          this.loading = false; // Afficher immédiatement les données en cache
          
          // Charger en arrière-plan pour mettre à jour le cache (sans bloquer l'UI)
          this.loadPatientsInBackground();
          return; // Sortir ici pour afficher immédiatement
        }
        
        // Si pas de cache, charger normalement avec loading
        this.loading = true;
        
        // OPTIMISATION: Utiliser CancelToken d'Axios pour annuler les requêtes obsolètes
        const CancelToken = axios.CancelToken;
        const source = CancelToken.source();
        this.currentRequest = source;
        
        // OPTIMISATION : Timeout plus long pour la première requête (construction du cache)
        patientService.getAllPatients({ 
          cancelToken: source.token,
          timeout: 30000, // 30 secondes pour la première requête
          params: { 
            status: this.filterStatus,
            page: this.pagination.current_page,
            per_page: this.pagination.per_page
          },
        })
          .then((res) => {
            // OPTIMISATION : Gérer correctement la réponse paginée
            const responseData = res.data?.data?.data || res.data?.data || res.data;
            const paginationData = res.data?.data?.pagination || res.data?.pagination || res.data?.meta;

            if (responseData) {
              this.patients = Array.isArray(responseData) ? responseData : [];
              // Stocker les métadonnées de pagination si disponibles
              if (paginationData) {
                this.pagination = {
                  current_page: paginationData.current_page || paginationData.current,
                  last_page: paginationData.last_page || paginationData.total_pages,
                  per_page: paginationData.per_page,
                  total: paginationData.total,
                  from: paginationData.from,
                  to: paginationData.to
                };
              }
            } else {
              // Ne pas vider le tableau si on a des données en cache
              if (this.patients.length === 0) {
                this.patients = [];
              }
            }
          })
          .catch((err) => {
            // Ignorer les erreurs d'annulation
            if (axios.isCancel(err)) {
              return;
            }
            
            // Détecter spécifiquement ERR_CONNECTION_REFUSED
            const isConnectionRefused = 
                err.code === 'ERR_CONNECTION_REFUSED' ||
                err.code === 'ECONNREFUSED' ||
                (err.message && err.message.includes('Connection refused')) ||
                (err.message && err.message.includes('ECONNREFUSED'));
            
            // Si c'est une erreur réseau et qu'on a des données en cache, les garder
            const isNetworkError = err.code === 'ERR_NETWORK' || 
                                  err.code === 'ERR_CONNECTION_RESET' ||
                                  err.code === 'ERR_CONNECTION_REFUSED' ||
                                  (err.message && err.message.includes('Network Error'));
            
            if (isNetworkError && !isConnectionRefused) {
              // Essayer de récupérer depuis le cache (sauf pour ERR_CONNECTION_REFUSED)
              const cached = cacheService.get('/patients', { per_page: 10, status: this.filterStatus, page: this.pagination.current_page });
              if (cached !== null && cached.data && Array.isArray(cached.data)) {
                console.log('[Cache Fallback] Utilisation du cache en cas d\'erreur réseau');
                this.patients = cached.data;
                // Afficher un message informatif (optionnel)
                if (this.$toast) {
                  this.$toast.warning('Données en cache affichées. Actualisation en cours...', {
                    timeout: 3000
                  });
                }
                return;
              }
            }
            
            console.error("Erreur lors du chargement des patients:", err);
            
            // Pour ERR_CONNECTION_REFUSED, ne pas utiliser le cache (serveur non démarré)
            if (isConnectionRefused) {
              // Le message d'erreur est déjà affiché par caller.services.js
              this.patients = [];
              return;
            }
            
            // Ne vider le tableau que si on n'a pas de données en cache
            if (this.patients.length === 0) {
              this.patients = [];
            }
          })
          .finally(() => {
            this.loading = false;
          });
      },
      
      // OPTIMISATION: Recherche avec debounce, loading state et annulation
      fetchPatient(request) {
        // Si la recherche est vide, recharger tous les patients
        // Sécurisation de request.trim()
        if (!request || typeof request !== 'string' || request.trim() === "") {
          this.loadPatients();
          return;
        }
        
        // OPTIMISATION: Annuler la recherche précédente si elle existe
        if (this.currentSearchRequest) {
          this.currentSearchRequest.cancel && this.currentSearchRequest.cancel('Search cancelled');
        }
        
        this.searchLoading = true;
        
        // OPTIMISATION: Utiliser CancelToken d'Axios pour annuler les requêtes obsolètes
        const CancelToken = axios.CancelToken;
        const source = CancelToken.source();
        this.currentSearchRequest = source;
        
        patientService.getSearchPatients(request, { 
          cancelToken: source.token,
          timeout: 20000, // 20 secondes pour les recherches
          params: { 
            status: this.filterStatus,
            page: 1, // Toujours revenir à la page 1 lors d'une nouvelle recherche
            per_page: 10
          },
        })
          .then((res) => {
            this.patients = res.data.data || [];
            if (res.data.pagination) {
              this.pagination = res.data.pagination;
            }
          })
          .catch((err) => {
            // Ignorer les erreurs d'annulation
            if (axios.isCancel(err)) {
              return;
            }
            
            // Si c'est une erreur réseau, ne pas vider le tableau
            const isNetworkError = err.code === 'ERR_NETWORK' || 
                                  err.code === 'ERR_CONNECTION_RESET' ||
                                  (err.message && err.message.includes('Network Error'));
            
            if (isNetworkError) {
              console.warn("Erreur réseau lors de la recherche:", err);
              // Garder les données actuelles au lieu de vider
              if (this.patients.length === 0) {
                // Si on n'a pas de données, essayer de charger depuis le cache
                const cached = cacheService.get('/patients', { per_page: 10, status: this.filterStatus });
                if (cached !== null && cached.data && Array.isArray(cached.data)) {
                  this.patients = cached.data;
                }
              }
            } else {
              console.error("Erreur lors de la recherche:", err);
              // Pour les autres erreurs, vider seulement si nécessaire
              if (this.patients.length === 0) {
                this.patients = [];
              }
            }
          })
          .finally(() => {
            this.searchLoading = false;
          });
      },
      
      // OPTIMISATION: Charger les patients en arrière-plan pour mettre à jour le cache
      loadPatientsInBackground() {
        const CancelToken = axios.CancelToken;
        const source = CancelToken.source();
        this.currentRequest = source;
        
        // OPTIMISATION : Timeout pour la mise à jour en arrière-plan
        patientService.getAllPatients({ 
          cancelToken: source.token, 
          silent: true,
          timeout: 30000, // 30 secondes pour la mise à jour
          params: { 
            status: this.filterStatus,
            page: this.pagination.current_page,
            per_page: this.pagination.per_page
          },
        })
          .then((res) => {
            // Mettre à jour silencieusement sans changer l'UI si les données sont identiques
            const responseData = res.data?.data?.data || res.data?.data || res.data;
            if (responseData && Array.isArray(responseData)) {
              // Vérifier si les données ont changé
              const newData = responseData;
              const currentData = this.patients;
              
              if (JSON.stringify(newData) !== JSON.stringify(currentData)) {
                this.patients = newData;
                console.log('[Cache] Données mises à jour en arrière-plan');
              }
              
              const paginationData = res.data?.data?.pagination || res.data?.pagination || res.data?.meta;
              if (paginationData) {
                this.pagination = {
                  current_page: paginationData.current_page || paginationData.current,
                  last_page: paginationData.last_page || paginationData.total_pages,
                  per_page: paginationData.per_page,
                  total: paginationData.total,
                  from: paginationData.from,
                  to: paginationData.to
                };
              }
            }
          })
          .catch(() => {
            // Silencieux
          });
      },

      handlePageChange(page) {
        this.pagination.current_page = page;
        this.loadPatients();
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      
      detail(uuid) {
        this.$router.push("/patients/detail/" + uuid);
      },
      update(uuid) {
        this.$router.push("/patients/update/" + uuid);
      },
      admit(uuid) {
        if (!uuid) {
          this.$toast.error("UUID du patient manquant");
          return;
        }
        // Utiliser le nom de la route pour une navigation plus fiable
        this.$router.push({ 
          name: 'patients.admit', 
          params: { uuid: uuid } 
        }).catch(err => {
          // Ignorer les erreurs de navigation si on est déjà sur la route
          if (err.name !== 'NavigationDuplicated') {
            console.error("Erreur de navigation:", err);
            this.$toast.error("Erreur lors de la navigation vers la page d'admission");
          }
        });
      },
      dme(uuid) {
        this.$router.push("/patients/dme/" + uuid);
      },
  
      async toggleActive(index, patient) {
        if (!patient || !patient.uuid) {
          this.$toast && this.$toast.error("Patient introuvable pour cette action.");
          return;
        }

        const currentlyActive = patient.is_active !== false;

        const message = currentlyActive
          ? "Confirmez-vous la désactivation de ce patient ?\nLe dossier restera consultable mais ne sera plus actif."
          : "Confirmez-vous la réactivation de ce patient ?";

        let confirmed = true;
        if (this.$bvModal && this.$bvModal.msgBoxConfirm) {
          confirmed = await this.$bvModal.msgBoxConfirm(message, {
            title: currentlyActive ? "Désactiver le patient" : "Réactiver le patient",
            size: "sm",
            buttonSize: "sm",
            okVariant: currentlyActive ? "danger" : "success",
            okTitle: currentlyActive ? "Désactiver" : "Réactiver",
            cancelTitle: "Annuler",
            footerClass: "p-2",
            centered: true,
          });
        } else {
          // Utiliser SweetAlert2 comme fallback moderne au lieu de window.confirm
          const result = await this.$swal.fire({
            title: currentlyActive ? "Désactiver ?" : "Réactiver ?",
            text: message,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: currentlyActive ? '#d33' : '#3085d6',
            cancelButtonColor: '#aaa',
            confirmButtonText: currentlyActive ? 'Oui, désactiver' : 'Oui, réactiver',
            cancelButtonText: 'Annuler'
          });
          confirmed = result.value;
        }

        if (!confirmed) {
          return;
        }

        try {
          if (currentlyActive) {
            await patientService.deletePatient(patient.uuid); // désactivation logique côté backend
          } else {
            await patientService.reactivatePatient(patient.uuid);
          }

          // Mettre à jour localement le statut sans recharger toute la liste
          this.$set(this.patients, index, {
            ...patient,
            is_active: !currentlyActive,
          });

          cacheService.clear();

          const toastMessage = currentlyActive
            ? "Patient désactivé avec succès."
            : "Patient réactivé avec succès.";

          if (this.$toast && this.$toast.success) {
            this.$toast.success(toastMessage, {
              position: "top-right",
              timeout: 3000,
            });
          }
        } catch (err) {
          console.error(err);
          this.$toast && this.$toast.error("Erreur lors du changement de statut du patient.");
        }
      },

      changeStatusFilter(newStatus) {
        if (this.filterStatus === newStatus) {
          return;
        }
        this.filterStatus = newStatus;
        // Recharger les patients en fonction du nouveau filtre
        if (this.q && this.q.trim() !== "") {
          this.fetchPatient(this.q.trim());
        } else {
          this.loadPatients();
        }
      },
      handlePageChange(page) {
        this.loadPatients(page);
        // Scroll to top of the table/page for better UX
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
  };
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";
select {
  cursor: pointer;
  height: 43px !important;
}

input[type="radio"].demo6 {
  display: none;
}

input[type="radio"].demo6+label {
  position: relative;
  padding-left: 1.3rem;
}

input[type="radio"].demo6+label::before,
input[type="radio"].demo6+label::after {
  display: block;
  position: absolute;
  box-sizing: border-box;
  content: "";
  border-radius: 1rem;
}

input[type="radio"].demo6+label::before {
  bottom: 0;
  left: 0;
  border: 1px solid #ccc;
  background-color: #eee;
  width: 1rem;
  height: 1rem;
}

input[type="radio"].demo6+label::after {
  bottom: 3px;
  left: 3px;
  width: calc(1rem - 6px);
  height: calc(1rem - 6px);
}

input[type="radio"].demo6:checked+label::after {
  background-color: #45c28e;
}

input[type="checkbox"].demo2 {
  display: none;
}

input[type="checkbox"].demo2+label::before {
  content: "";
  border: 1px solid #45c28e;
  padding: 0 0.6rem;
  margin-right: 0.3rem;
}

input[type="checkbox"].demo2:checked+label::before {
  background-color: #45c28e;
}

/* OPTIMISATION: Styles pour skeleton loaders (affichage progressif) */
.skeleton-loader {
  height: 20px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s ease-in-out infinite;
  border-radius: 4px;
  margin: 5px 0;
  /* OPTIMISATION: Isolation de layout pour les animations */
  contain: layout style paint;
  /* OPTIMISATION: Accélération GPU */
  will-change: background-position;
  transform: translateZ(0);
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* OPTIMISATION: Amélioration de la performance du rendu */
.table tbody tr {
  transition: background-color 0.2s ease;
  /* OPTIMISATION: Isolation de layout pour éviter les reflows */
  contain: layout style;
  /* OPTIMISATION: Accélération GPU */
  will-change: background-color;
}

.table tbody tr:hover {
  background-color: #f8f9fa;
}

/* OPTIMISATION: Optimisation du rendu du tableau */
.table-responsive {
  /* OPTIMISATION: Isolation de layout */
  contain: layout style paint;
  /* OPTIMISATION: Réduire les reflows */
  will-change: scroll-position;
}

/* OPTIMISATION: Optimisation des skeleton loaders */
.skeleton-loader {
  /* OPTIMISATION: Isolation de layout pour les animations */
  contain: layout style paint;
  /* OPTIMISATION: Accélération GPU */
  will-change: background-position;
  transform: translateZ(0);
}

/* ---- Responsive: page Liste des patients ---- */
.patients-list-page {
  padding-left: 0.5rem;
  padding-right: 0.5rem;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
  background: radial-gradient(circle at top left, #f0f9ff 0, #f9fafb 40%, #ffffff 100%);
}
@media (min-width: 576px) {
  .patients-list-page {
    padding-left: 1rem;
    padding-right: 1rem;
    padding-top: 1rem;
    padding-bottom: 1rem;
  }
}

.patients-list-title {
  background-color: var(--clr-main, #011c61) !important;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
  font-size: 1rem;
  border-radius: 1rem;
  border: none;
}

.patients-list-title-main {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.patients-list-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  background-color: rgba(15, 23, 42, 0.12);
}

.patients-list-title-icon i {
  font-size: 1.35rem;
}

.patients-list-title-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.patients-list-title-label {
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.patients-list-title-subtitle {
  font-size: 0.8rem;
  opacity: 0.9;
  margin-top: 0.2rem;
}
@media (min-width: 576px) {
  .patients-list-title {
    font-size: 1.25rem;
  }
}

.patients-card-shell {
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
}

.patients-card-body {
  padding: 1.25rem 1rem;
}

@media (min-width: 768px) {
  .patients-card-body {
    padding: 1.75rem 1.5rem;
  }
}

.patients-toolbar {
  width: 100%;
}
.patients-toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.btn-new-patient {
  border-radius: 999px;
  padding-inline: 1.3rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.btn-new-patient-wrap {
  flex: 0 0 auto;
}
.patients-search-wrap {
  flex: 1 1 100%;
  min-width: 0;
}
@media (min-width: 576px) {
  .patients-search-wrap {
    flex: 1 1 200px;
    max-width: 400px;
  }
}
.patients-search-wrap .form-control {
  width: 100%;
}

/* Barre de recherche: pas de vert au survol/focus, bordure bleue #022a8a */
.patients-search-wrap .form-control:hover,
.patients-search-wrap .form-control:focus {
  border-color: #022a8a !important;
  box-shadow: 0 0 0 0.15rem rgba(2, 42, 138, 0.25) !important;
  background-color: #ffffff !important;
  color: #0f172a !important;
}

.patients-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #0f172a;
  font-size: 0.85rem;
}

.patients-summary-text {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.3rem;
}

.patients-summary-count {
  font-weight: 600;
}

.patients-summary-filter {
  color: #4b5563;
}

/* Table: scroll horizontal sur petits écrans si affiché */
.patients-table-wrap {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}
@media (max-width: 767.98px) {
  .patients-table-wrap table {
    min-width: 800px;
  }
}

.patients-table-head-row {
  background: linear-gradient(
    90deg,
    rgba(var(--clr-main-rgb), 0.12),
    rgba(var(--clr-main-rgb), 0.04)
  );
}

.patients-table-head-row th {
  border-bottom: 1px solid rgba(148, 163, 184, 0.6);
  font-weight: 600;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.patients-table-body td {
  font-size: 0.86rem;
}

.patient-row-inactive {
  opacity: 0.6;
}

.patient-status-badge {
  font-size: 0.65rem;
}

.patients-action-cell {
  width: 1%;
  white-space: nowrap;
  position: relative;
}

.patients-action-toggle {
  display: none;
}

.patients-action-menu {
  min-width: 220px;
  padding: 0.35rem 0;
  border-radius: 0.6rem;
  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.25);
  border: 1px solid rgba(148, 163, 184, 0.4);
  background-color: #ffffff;
  z-index: 1100;
}

.patients-action-menu .dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.85rem;
  padding: 0.35rem 0.75rem;
}

.patients-action-menu .dropdown-item i {
  width: 18px;
  text-align: center;
}

.patients-action-menu hr {
  margin: 0.25rem 0.75rem;
}

/* Cartes mobile */
.patients-cards-skeleton {
  min-height: 200px;
}
.patient-card-skeleton {
  height: 88px;
  border-radius: 8px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s ease-in-out infinite;
}

.patients-cards {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.patient-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #fff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}
.patient-card-main {
  flex: 1;
  min-width: 0;
}
.patient-card-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}
.patient-card-name {
  font-weight: 600;
  color: #212529;
  text-transform: capitalize;
}
.patient-card-ipp {
  font-size: 0.8rem;
  color: #6c757d;
}
.patient-card-details {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  font-size: 0.85rem;
  color: #495057;
}
.patient-card-details .detail-item {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}
.patient-card-details .detail-address {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.patient-card-actions {
  flex-shrink: 0;
}
.patient-card-actions .dropdown-menu {
  font-size: 0.9rem;
}

/* Bouton "Nouveau patient" - hover en bleu #022a8a */
.btn-new-patient-wrap .btn.btn-primary:hover {
  background-color: #022a8a !important;
  border-color: #022a8a !important;
}
/* Pagination personnalisée Medkey */
.custom-medkey-pagination {
  gap: 5px;
}

.custom-medkey-pagination .page-item .page-link {
  border-radius: 8px !important;
  margin: 0 2px;
  border: none;
  color: #475569;
  font-weight: 600;
  font-size: 0.85rem;
  padding: 8px 14px;
  transition: all 0.2s ease;
  background-color: #f1f5f9;
}

.custom-medkey-pagination .page-item.active .page-link {
  background-color: var(--clr-main) !important;
  color: white !important;
  box-shadow: 0 4px 12px rgba(var(--clr-main-rgb), 0.25);
}

.custom-medkey-pagination .page-item:not(.active):hover .page-link {
  background-color: #e2e8f0;
  color: var(--clr-main);
}

.custom-medkey-pagination .page-item.disabled .page-link {
  background-color: transparent;
  opacity: 0.5;
}

.patients-pagination-info {
  font-size: 0.8rem;
  letter-spacing: 0.02em;
}

.patients-pagination-info .font-weight-bold {
  color: #1e293b;
}

@media (max-width: 767.98px) {
  .patients-pagination-footer {
    padding: 1rem 0.5rem;
    background-color: #f8fafc;
    border-radius: 12px;
    margin-top: 1.5rem !important;
  }
}
</style>
