<template>
  <section class="container-scroller personnel-list-page">

    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page -->
        <h3 v-once class="personnel-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="personnel-list-title-main">
            <span class="personnel-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-account-group-outline"></i>
            </span>
            <div class="personnel-list-title-text">
              <span class="personnel-list-title-label">
                Liste du personnel
              </span>
              <span class="personnel-list-title-subtitle">
                Gérez les membres de votre personnel en toute simplicité.
              </span>
            </div>
          </div>
        </h3>

        <div class="card personnel-card-shell">

          <div class="card-body personnel-card-body">
            <!-- Barre d’outils responsive -->
            <div class="personnel-toolbar mb-3 mb-sm-4">
              <div class="personnel-toolbar-row">
                <router-link to="/grh/create" class="btn-new-personnel-wrap">
                  <button
                    class="btn btn-primary btn-sm w-100 w-sm-auto btn-new-personnel"
                    type="button"
                    style="background-color: #011c61 !important; border-color: #011c61 !important; color: white !important;"
                  >
                    Nouvel employé
                  </button>
                </router-link>
                <div class="personnel-search-wrap">
                  <input
                    @input="debouncedSearch(q)"
                    type="text"
                    v-model="q"
                    class="form-control rounded-pill py-2 py-sm-3"
                    placeholder="Rechercher un employé ..."
                    aria-label="Rechercher un employé"
                  />
                </div>
              </div>
            </div>

            <!-- Résumé discret de la liste -->
            <div class="personnel-summary mb-3 mb-sm-4" v-if="!loading && !searchLoading">
              <p class="personnel-summary-text mb-0">
                <span class="personnel-summary-count">
                  {{ employers.length }}
                </span>
                {{ employers.length > 1 ? 'employés' : 'employé' }} dans la liste
                <span v-if="q" class="personnel-summary-filter">
                  • filtre actif : « {{ q }} »
                </span>
              </p>
            </div>

            <!-- Skeleton loaders (desktop) -->
            <div v-if="loading || searchLoading" class="table-responsive d-none d-md-block" style="min-height:200px">
              <table class="table table-bordered table-hover">
                <thead>
                  <tr style="background-color: #011c61; color: white">
                    <th>#</th>
                    <th>Nom</th>
                    <th>Prénom(s)</th>
                    <th>Téléphone</th>
                    <th>Service</th>
                    <th>Poste</th>
                    <th>Statut</th>
                    <th>Email</th>
                    <th>Sexe</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="n in 10" :key="`skeleton-${n}`">
                    <td v-for="i in 10" :key="i"><div class="skeleton-loader"></div></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Tableau : visible à partir de md -->
            <div
              v-show="!loading && !searchLoading"
              class="table-responsive d-none d-md-block personnel-table-wrap"
              style="min-height:200px"
            >
              <table class="table table-bordered table-hover mb-0">
                <thead>
                  <tr class="personnel-table-head-row" style="background-color: #011c61; color: white">
                    <th>#</th>
                    <th>Nom</th>
                    <th>Prénom(s)</th>
                    <th>Téléphone</th>
                    <th>Service</th>
                    <th>Poste</th>
                    <th>Statut</th>
                    <th>Email</th>
                    <th>Sexe</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody class="personnel-table-body">
                  <tr v-if="employers.length === 0 && !loading && !searchLoading">
                    <td colspan="10" class="text-center p-4">
                      <p class="text-muted">Aucun employé trouvé</p>
                    </td>
                  </tr>
                  <tr v-for="(employer, index) in employers" :key="employer.uuid">
                    <td>{{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}</td>
                    <td style="text-transform: uppercase">{{ employer.last_name }}</td>
                    <td style="text-transform: capitalize">{{ employer.first_name }}</td>
                    <td>{{ employer.phone_number }}</td>
                    <td>
                      <span v-if="employer.service && employer.service.name">{{ employer.service.name }}</span>
                      <span v-else class="text-muted">-</span>
                    </td>
                    <td>
                      <span v-if="employer.function">{{ employer.function }}</span>
                      <span v-else class="text-muted">-</span>
                    </td>
                    <td>
                      <b-badge :variant="(employer.employment_status || '').toLowerCase() === 'actif' ? 'success' : 'secondary'">
                        {{ employer.employment_status || 'Non défini' }}
                      </b-badge>
                    </td>
                    <td>{{ employer.email }}</td>
                    <td>{{ employer.sex }}</td>
                    <td class="text-center personnel-action-cell">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light medkey-action-toggle no-caret"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                        >
                          <i class="mdi mdi-dots-vertical" aria-hidden="true" style="font-size: 1.2rem; color: #011c61;"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-right action-button-div personnel-action-menu">
                          <a @click="details(employer.uuid)" class="dropdown-item" style="cursor: pointer;">
                            <i class="mdi mdi-eye menu-icon text-primary"></i>
                            <span>Détail</span>
                          </a>
                          <hr class="m-1" />
                          <a @click="update(employer.uuid)" class="dropdown-item" style="cursor: pointer;">
                            <i class="mdi mdi-pencil text-warning" aria-hidden="true"></i>
                            <span>Modifier</span>
                          </a>
                          <a @click="supprimer(index)" class="dropdown-item text-danger" style="cursor: pointer;">
                            <i class="mdi mdi-delete menu-icon"></i>
                            <span>Supprimer</span>
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination moderne -->
            <div class="personnel-pagination-footer mt-4" v-if="pagination.last_page > 1">
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                <div class="personnel-pagination-info text-muted small order-2 order-md-1">
                  Affichage de <span class="font-weight-bold">{{ pagination.from || 0 }}</span> à <span class="font-weight-bold">{{ pagination.to || 0 }}</span> sur <span class="font-weight-bold">{{ pagination.total || 0 }}</span> employés
                </div>
                <div class="personnel-pagination-nav order-1 order-md-2">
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

    <!-- Modal de confirmation de suppression -->
    <div class="modal fade" id="confirmDeleteModal" role="dialog" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content border-0 shadow">
          <div class="modal-header bg-light">
            <h5 class="modal-title">Confirmer la suppression</h5>
            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4 text-center">
            <i class="mdi mdi-alert-circle-outline text-danger mb-3" style="font-size: 3rem;"></i>
            <p>Êtes-vous sûr de vouloir supprimer l'employé <strong>{{ deleteName }}</strong> ?</p>
            <p class="text-muted small">Cette action est irréversible.</p>
          </div>
          <div class="modal-footer border-0 bg-light">
            <button type="button" class="btn btn-secondary rounded-pill" data-dismiss="modal">Annuler</button>
            <button type="button" class="btn btn-danger rounded-pill px-4" @click="confirmDelete">Supprimer</button>
          </div>
        </div>
      </div>
    </div>

  </section>
</template>

<script>
import $ from "jquery";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.js";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.min.js";
import { employerService } from "@/_services";
import { debounceSearch } from "@/_services/debounce.service";
import { useToast } from "vue-toastification";

export default {
  name: "employers",
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      employers: [],
      loading: false,
      searchLoading: false,
      deleteIndex: null,
      deleteName: "",
      q: "",
      uuid: "",
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
        from: 0,
        to: 0
      },
      debouncedSearch: null,
    };
  },
  mounted() {
    this.loadEmployers();
    
    this.debouncedSearch = debounceSearch((query) => {
      this.fetchEmployer(query);
    }, 300);
  },
  activated() {
    this.loadEmployers();
  },
  watch: {
    $route(to, from) {
      const isListRoute = to.name === "grh.list" || to.path === "/grh/list";
      const cameFromOther = from && from.name && from.name !== "grh.list";
      if (isListRoute && cameFromOther) {
        this.loadEmployers();
      }
    },
  },
  methods: {
    loadEmployers(searchTerm = null) {
      this.loading = true;
      const queryParams = {
        page: this.pagination.current_page,
        per_page: this.pagination.per_page,
        _: Date.now()
      };
      
      // Utiliser le terme de recherche passé ou celui du modèle
      const search = searchTerm || this.q;
      if (search && search.trim() !== "") {
        queryParams.search = search;
      }

      employerService.getAllEmployers({ 
        params: queryParams 
      }).then((res) => {
        // Gérer la structure de réponse paginée de Laravel
        const responseData = res.data?.data?.data || res.data?.data || res.data;
        const paginationData = res.data?.data?.pagination || res.data?.pagination || res.data?.meta;

        if (responseData) {
          this.employers = Array.isArray(responseData) ? responseData : [];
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
      }).catch((err) => {
        console.error(err);
        this.toast.error("Erreur lors du chargement du personnel");
      }).finally(() => {
        this.loading = false;
      });
    },
    fetchEmployer(request) {
      if (!request || request.trim() === "") {
        this.pagination.current_page = 1;
        this.loadEmployers();
        return;
      }
      
      this.searchLoading = true;
      employerService.getSearchEmployers(request + "?page=" + this.pagination.current_page).then((res) => {
        const responseData = res.data?.data?.data || res.data?.data || res.data;
        const paginationData = res.data?.data?.pagination || res.data?.pagination || res.data?.meta;

        if (responseData) {
          this.employers = Array.isArray(responseData) ? responseData : [];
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
      }).catch((err) => {
        console.error(err);
      }).finally(() => {
        this.searchLoading = false;
      });
    },
    handlePageChange(page) {
      this.pagination.current_page = page;
      if (this.q && this.q.trim() !== "") {
        this.fetchEmployer(this.q);
      } else {
        this.loadEmployers();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    update(uuid) {
      this.$router.push("/grh/update/" + uuid);
    },
    details(uuid) {
      this.$router.push("/grh/detail/" + uuid);
    },
    supprimer(index) {
      this.deleteIndex = index;
      this.deleteName =
        this.employers[index].last_name + " " + this.employers[index].first_name;
      $("#confirmDeleteModal").modal("show");
    },
    confirmDelete() {
      const index = this.deleteIndex;
      if (index !== null) {
        employerService
          .deleteEmployer(this.employers[index].uuid)
          .then((res) => {
            this.employers.splice(index, 1);
            this.toast.success("Employé supprimé avec succès");
            this.loadEmployers(); // Recharger pour mettre à jour la pagination
          })
          .catch((err) => {
            console.error(err);
            this.toast.error("Erreur lors de la suppression");
          })
          .finally(() => {
            this.deleteIndex = null;
            this.deleteName = "";
            $("#confirmDeleteModal").modal("hide");
          });
      }
    },
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";

.personnel-list-page {
  padding: 0.5rem;
  background: radial-gradient(circle at top left, #f0f9ff 0, #f9fafb 40%, #ffffff 100%);
}

@media (min-width: 576px) {
  .personnel-list-page {
    padding: 1rem;
  }
}

.personnel-list-title {
  background-color: #011c61 !important;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
  font-size: 1rem;
  border-radius: 1rem;
  border: none;
}

.personnel-list-title-main {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.personnel-list-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  background-color: rgba(255, 255, 255, 0.12);
}

.personnel-list-title-icon i {
  font-size: 1.5rem;
}

.personnel-list-title-text {
  display: flex;
  flex-direction: column;
}

.personnel-list-title-label {
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.personnel-list-title-subtitle {
  font-size: 0.85rem;
  opacity: 0.9;
  margin-top: 0.1rem;
}

.personnel-card-shell {
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
}

.personnel-card-body {
  padding: 1.25rem 1rem;
}

@media (min-width: 768px) {
  .personnel-card-body {
    padding: 1.75rem 1.5rem;
  }
}

.personnel-toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.btn-new-personnel {
  border-radius: 999px;
  padding-inline: 1.5rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-new-personnel:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(1, 28, 97, 0.2);
}

.personnel-search-wrap {
  flex: 1 1 300px;
  max-width: 500px;
}

.personnel-search-wrap .form-control:focus {
  border-color: #011c61 !important;
  box-shadow: 0 0 0 0.15rem rgba(1, 28, 97, 0.25) !important;
}

.personnel-summary {
  font-size: 0.85rem;
  color: #475569;
}

.personnel-summary-count {
  font-weight: 700;
  color: #011c61;
}

.personnel-table-wrap {
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.personnel-table-head-row th {
  font-weight: 600;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 1rem;
}

.personnel-action-menu {
  min-width: 180px;
  border-radius: 0.75rem;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
}

.personnel-action-menu .dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1rem;
  font-size: 0.85rem;
  font-weight: 500;
}

.skeleton-loader {
  height: 20px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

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
  background-color: #f1f5f9;
}

.custom-medkey-pagination .page-item.active .page-link {
  background-color: #011c61 !important;
  color: white !important;
}

.personnel-pagination-info {
  font-size: 0.8rem;
}
</style>
