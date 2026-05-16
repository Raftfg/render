<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page -->
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-store-24-hour text-white"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Gestion des Magasins</span>
              <span class="config-list-title-subtitle">Répertoire des points de stockage et de distribution.</span>
            </div>
          </div>
        </h3>

        <div class="card config-card-shell">
          <div class="card-body config-card-body">
            <!-- Barre d’outils -->
            <div class="config-toolbar mb-4">
              <div class="config-toolbar-row justify-content-between w-100">
                <div class="config-title-inline">
                    <h4 class="font-weight-600 color-blue-dark mb-0">Répertoire des magasins</h4>
                </div>
                <button
                  type="button"
                  class="btn btn-primary btn-sm btn-new-config"
                  data-toggle="modal" 
                  data-target="#addStoreModal"
                  @click="clearData">
                  <i class="mdi mdi-plus-circle mr-1"></i>
                  Nouveau Magasin
                </button>
              </div>
            </div>

            <div class="table-responsive config-table-wrap">
              <table
                ref="myTable"
                class="table table-bordered table-hover mb-0"
              >
                <thead>
                  <tr class="config-table-head-row">
                    <th class="px-4 py-3" style="width: 50px;">#</th>
                    <th class="px-4 py-3" style="width: 120px;">CODE</th>
                    <th class="px-4 py-3">NOM DU MAGASIN</th>
                    <th class="px-4 py-3">EMPLACEMENT</th>
                    <th class="px-4 py-3 text-right" style="width: 100px;">ACTIONS</th>
                  </tr>
                </thead>
                <tbody class="config-table-body">
                  <tr v-for="(store, index) in stores" :key="resolveStoreId(store)">
                    <td class="px-4 py-3 font-weight-600 text-muted">{{ index + 1 }}</td>
                    <td class="px-4 py-3">
                      <span class="badge rounded-pill px-3 py-2" style="background-color: rgba(1, 28, 97, 0.08); color: #011c61; border: 1px solid rgba(1, 28, 97, 0.1); font-weight: 600;">
                        {{ store.code }}
                      </span>
                    </td>
                    <td class="px-4 py-3">
                      <div class="d-flex align-items-center">
                        <div class="config-item-icon mr-3">
                          <i class="mdi mdi-home-modern color-blue-dark"></i>
                        </div>
                        <span class="font-weight-600 color-blue-dark">{{ store.name }}</span>
                      </div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="d-flex align-items-center text-muted">
                        <i class="mdi mdi-map-marker-outline mr-1"></i>
                        {{ store.location }}
                      </div>
                    </td>
                    <td class="px-4 py-3 text-right config-action-cell">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light config-action-toggle dropdown-toggle"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                        >
                          <i class="mdi mdi-dots-vertical text-dark" aria-hidden="true"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-right config-action-menu">
                          <a 
                            @click="populateStoreStocks(resolveStoreId(store))" 
                            class="dropdown-item"
                            title="Voir les stocks"
                            data-toggle="modal" 
                            data-target="#showStocks">
                            <i class="mdi mdi-eye text-info"></i>
                            <span>Consulter les stocks</span>
                          </a>
                          <a 
                            @click="preparingForStoreUpdate(resolveStoreId(store))" 
                            class="dropdown-item"
                            title="Modifier"
                            data-toggle="modal" 
                            data-target="#updateStoreModal">
                            <i class="mdi mdi-pencil text-primary"></i>
                            <span>Modifier les informations</span>
                          </a>
                          <hr class="m-1" />
                          <a 
                            @click="supprimer(index)" 
                            class="dropdown-item text-danger"
                            title="Supprimer">
                            <i class="mdi mdi-delete"></i>
                            <span>Supprimer le magasin</span>
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Voir Stocks -->
    <div class="modal fade" id="showStocks" role="dialog" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg" style="width: 100%;">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-package-variant mr-2"></i> Stocks rattachés
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearAssociatedStocks">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4 text-center">
            <div v-if="loadingStocks" class="py-5">
              <div class="spinner-border text-primary" role="status">
                <span class="sr-only">Chargement...</span>
              </div>
            </div>
            <div v-else-if="stocks && stocks.length > 0">
              <ul class="list-group list-group-flush text-left">
                <li v-for="(stock, index) in stocks" :key="stock.uuid" class="list-group-item d-flex align-items-center border-0 rounded mb-2 bg-light">
                  <span class="badge badge-primary badge-pill mr-3">{{ index + 1 }}</span>
                  <span class="font-weight-600 color-blue-dark">{{ stock.name }}</span>
                </li>
              </ul>
            </div>
            <div v-else class="py-5">
              <i class="mdi mdi-package-variant-closed text-muted opacity-50 mb-3 d-block" style="font-size: 3rem;"></i>
              <p class="text-muted">Aucun stock n'est lié à ce magasin actuellement.</p>
            </div>
          </div>
          <div class="config-modal-footer border-top-0 pb-4 justify-content-center">
            <button type="button" class="btn btn-light px-5 rounded-pill" data-dismiss="modal" @click="clearAssociatedStocks">Fermer</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Ajouter -->
    <div class="modal fade" id="addStoreModal" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg" style="width: 100%;">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-plus-box mr-2"></i> Nouveau Magasin
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="createStore">
              <div class="form-group mb-4">
                <label class="config-form-label">NOM DU MAGASIN <span class="text-danger">*</span></label>
                <input
                  v-model="store.name"
                  type="text"
                  class="form-control config-input"
                  :class="{ 'is-invalid': formErrors.store.name.haveError }"
                  placeholder="Ex: Magasin Central"
                  required
                />
                <div class="invalid-feedback" v-if="formErrors.store.name.haveError">
                  {{ formErrors.store.name.message }}
                </div>
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">EMPLACEMENT <span class="text-danger">*</span></label>
                <input
                  v-model="store.location"
                  type="text"
                  class="form-control config-input"
                  :class="{ 'is-invalid': formErrors.store.location.haveError }"
                  placeholder="Ex: Aile Nord, RDC"
                  required
                />
                <div class="invalid-feedback" v-if="formErrors.store.location.haveError">
                  {{ formErrors.store.location.message }}
                </div>
              </div>

              <div class="config-modal-footer px-0 pb-0 border-top-0">
                <button type="button" class="btn btn-outline-secondary px-4 mr-2" data-dismiss="modal" @click="clearData">Annuler</button>
                <button type="submit" class="btn btn-primary px-5 btn-new-config">Ajouter</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Modifier -->
    <div class="modal fade" id="updateStoreModal" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg" style="width: 100%;">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-pencil-box mr-2"></i> Modification du Magasin
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="updateStore">
              <div class="form-group mb-4">
                <label class="config-form-label">NOM DU MAGASIN <span class="text-danger">*</span></label>
                <input
                  v-model="store.name"
                  type="text"
                  class="form-control config-input"
                  :class="{ 'is-invalid': formErrors.store.name.haveError }"
                  placeholder="Nom du magasin"
                  required
                />
                <div class="invalid-feedback" v-if="formErrors.store.name.haveError">
                  {{ formErrors.store.name.message }}
                </div>
              </div>

              <div class="form-group mb-4">
                <label class="config-form-label">EMPLACEMENT <span class="text-danger">*</span></label>
                <input
                  v-model="store.location"
                  type="text"
                  class="form-control config-input"
                  :class="{ 'is-invalid': formErrors.store.location.haveError }"
                  placeholder="Emplacement"
                  required
                />
                <div class="invalid-feedback" v-if="formErrors.store.location.haveError">
                  {{ formErrors.store.location.message }}
                </div>
              </div>

              <div class="config-modal-footer px-0 pb-0 border-top-0">
                <button type="button" class="btn btn-outline-secondary px-4 mr-2" data-dismiss="modal" @click="clearData">Annuler</button>
                <button type="submit" class="btn btn-primary px-5 btn-new-config">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Suppression -->
    <div class="modal fade" id="confirmDeleteModal" role="dialog" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="config-modal shadow-lg" style="width: 100%;">
          <div class="config-modal-body p-4 text-center">
            <div class="icon-circle bg-danger-light text-danger mb-4 mx-auto">
              <i class="mdi mdi-alert-outline" style="font-size: 2.5rem;"></i>
            </div>
            <h4 class="font-weight-600 mb-3">Suppression Définitive</h4>
            <p class="text-muted px-3">
              Êtes-vous sûr de vouloir supprimer le magasin <strong class="color-blue-dark">{{ deleteName }}</strong> ? Cette action est irréversible.
            </p>
            <div class="d-flex justify-content-center mt-4">
              <button type="button" class="btn btn-light px-4 mr-3 rounded-pill" data-dismiss="modal">Non, garder</button>
              <button type="button" class="btn btn-danger px-4 rounded-pill" @click="confirmDelete">Oui, supprimer</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import $ from "jquery";
import JSZip from "jszip";
window.JSZip = JSZip;
import pdfMake from "pdfmake/build/pdfmake";
import vfsFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = vfsFonts.pdfMake.vfs;

import "datatables.net-dt";
import "datatables.net-bs4/js/dataTables.bootstrap4";
import FrenchTranslation from "@/assets/datatable/French.json";
import "bootstrap/dist/js/bootstrap.js";

import { storeService } from "@/_services";
import cacheService from "@/_services/cache.service";
import { POSITION } from "vue-toastification";

export default {
  name: "list-store",

  data() {
    return {
      stocks: [],
      stocksExist: true,
      loadingStocks: false,
      stores: [],
      store: {
        name: "",
        location: "",
      },
      deleteIndex: null,
      deleteName: "",
      table: null,
      formErrors: { 
        store: {
          name: { haveError: false, message: "" },
          location: { haveError: false, message: "" },
        },
      },
    };
  },
  mounted() {
    this.refreshStores();
  },
  methods: {
    resolveStoreId(store) {
      return store && (store.uuid || store.id);
    },
    closeModal(modalId) {
      const modal = $(modalId);
      if (modal.length) {
        modal.modal("hide");
        modal.one("hidden.bs.modal", () => {
          $("body").removeClass("modal-open");
          $(".modal-backdrop").remove();
        });
      } else {
        $("body").removeClass("modal-open");
        $(".modal-backdrop").remove();
      }
    },
    rebuildTable() {
      if (!$.fn.DataTable) return;
      const tableEl = this.$refs.myTable;
      if (tableEl && $.fn.DataTable.isDataTable(tableEl)) {
        $(tableEl).DataTable().destroy();
      }
      this.table = null;
      this.$nextTick(() => {
        this.initDataTable();
      });
    },

    refreshStores() {
      storeService.getAllStores().then((res) => {
        this.stores = res && res.data && res.data.data ? res.data.data : [];
        this.rebuildTable();
      });
    },
    initDataTable() {
      this.$nextTick(() => {
        if (!$.fn.DataTable) return;
        const tableEl = this.$refs.myTable;
        if (!tableEl) return;
        if ($.fn.DataTable.isDataTable(tableEl)) {
          $(tableEl).DataTable().destroy();
        }
        this.table = $(tableEl).DataTable({
          pageLength: 10,
          paging: true,
          searching: true,
          lengthChange: true,
          destroy: true,
          language: FrenchTranslation,
          dom: '<"row mb-3"<"col-md-6"l><"col-md-6"f>><"row"<"col-md-12"tr>><"row mt-3"<"col-md-5"i><"col-md-7"p>>',
          columnDefs: [{ orderable: false, targets: 4 }]
        });
      });
    },
    populateStoreStocks(uuid) {
      this.clearAssociatedStocks();
      this.loadingStocks = true;
      this.stocksExist = true;
      storeService.getStocks(uuid)
        .then((response) => {
          this.stocks = response.data.data;
          this.stocksExist = this.stocks.length > 0;
        })
        .catch((error) => {
          console.error("Error fetching related stocks:", error);
        })
        .finally(() => {
          this.loadingStocks = false;
        });
    },
    clearAssociatedStocks() {
      this.stocks = [];
      this.stocksExist = true;
    },
    clearStoreData() {
      this.store = {
        name: "",
        location: "",
      };
    },
    preparingForStoreUpdate(uuid) {
      this.clearStoreError();
      const storeId = uuid;
      storeService.getStore(storeId).then((res) => {
        this.store = res.data.data;
        this.store.uuid = this.store.uuid || storeId;
        this.store.id = this.store.id || storeId;
      });
    },
    clearStoreError() {
      this.formErrors = { 
        store: {
          name: { haveError: false, message: "" },
          location: { haveError: false, message: "" },
        },
      };
    },
    clearData() {
      this.clearStoreData();
      this.clearStoreError();
    },
    createStore() {
      this.clearStoreError();
      storeService.addStore(this.store)
        .then((res) => {
          const created = res && res.data && res.data.data ? res.data.data : null;
          const createdId = created && (created.uuid || created.id);
          if (created && createdId) {
            this.stores = [created, ...this.stores.filter((item) => this.resolveStoreId(item) !== createdId)];
            this.rebuildTable();
          } else {
            this.refreshStores();
          }
          cacheService.remove('/stores');
          this.closeModal("#addStoreModal");
          this.showToast("Magasin enregistré avec succès !", "success");
          this.clearData();
        })
        .catch((error) => {
          this.handleErrors(error);
        });
    },
    updateStore() {
      this.clearStoreError();
      const payload = { ...this.store };
      storeService.updateStore(payload)
        .then((res) => {
          const updated = res && res.data && res.data.data ? res.data.data : null;
          const updatedId = this.resolveStoreId(updated);
          if (updated && updatedId) {
            const index = this.stores.findIndex((item) => this.resolveStoreId(item) === updatedId);
            if (index !== -1) {
              this.stores.splice(index, 1, updated);
            } else {
              this.stores = [updated, ...this.stores];
            }
            this.rebuildTable();
          } else {
            const payloadId = this.resolveStoreId(payload);
            if (payloadId) {
              const index = this.stores.findIndex((item) => this.resolveStoreId(item) === payloadId);
              if (index !== -1) {
                this.stores.splice(index, 1, { ...payload });
                this.rebuildTable();
              } else {
                this.refreshStores();
              }
            } else {
              this.refreshStores();
            }
          }
          cacheService.remove('/stores');
          this.closeModal("#updateStoreModal");
          this.showToast("Modification enregistrée.", "success");
          this.clearData();
        })
        .catch((error) => {
          this.handleErrors(error);
        });
    },
    handleErrors(error) {
      if (error.response && error.response.data && error.response.data.errors) {
        const errors = error.response.data.errors;
        if (errors.name) {
          this.formErrors.store.name.message = errors.name[0];
          this.formErrors.store.name.haveError = true;
        }
        if (errors.location) {
          this.formErrors.store.location.message = errors.location[0];
          this.formErrors.store.location.haveError = true;
        }
      }
    },
    supprimer(index) {
      this.deleteIndex = index;
      this.deleteName = this.stores[index].name;
      $("#confirmDeleteModal").modal("show");
    },
    confirmDelete() {
      const index = this.deleteIndex;
      if (index !== null) {
        const storeId = this.resolveStoreId(this.stores[index]);
        if (!storeId) {
          this.showToast("Magasin introuvable.", "error");
          return;
        }
        storeService.deleteStore(storeId)
          .then((res) => {
            this.stores.splice(index, 1);
            this.rebuildTable();
            cacheService.remove('/stores');
            this.showToast(res.data.data.message || "Magasin supprimé.", "success");
            this.closeModal("#confirmDeleteModal");
          })
          .catch((err) => {
            this.showToast(err.response?.data?.data?.message || "Erreur de suppression.", "error");
          });
      }
    },
    showToast(message, type = "success") {
      this.$toast[type](message, {
        position: POSITION.TOP_RIGHT,
        timeout: 3000,
        bodyStyle: {
          borderRadius: "12px",
          fontWeight: "600",
        },
      });
    }

  },
};
</script>

<style scoped>
@import "../../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

.config-list-page {
  padding: 1rem;
  background: radial-gradient(circle at top left, #f0f9ff 0, #f9fafb 40%, #ffffff 100%);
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

.config-toolbar {
  width: 100%;
}

.config-toolbar-row {
  display: flex;
  align-items: center;
  gap: 1rem;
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

.config-table-body td {
  font-size: 0.9rem;
  vertical-align: middle;
}

.config-item-icon {
  width: 40px;
  height: 40px;
  background-color: #eef2ff;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
}

.config-action-cell {
  width: 1%;
  white-space: nowrap;
  position: relative;
}

.config-action-toggle {
  border-radius: 999px;
  padding: 0.25rem 0.5rem;
  border-color: rgba(148, 163, 184, 0.5) !important;
  background-color: #ffffff;
}

.config-action-toggle:hover {
  background-color: rgba(1, 28, 97, 0.05);
  border-color: #011c61 !important;
}

.config-action-menu {
  min-width: 220px;
  padding: 0.5rem 0;
  border-radius: 0.6rem;
  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.25);
  border: 1px solid rgba(148, 163, 184, 0.3);
  background-color: #ffffff;
  z-index: 1050;
}

.config-action-menu .dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.config-action-menu .dropdown-item:hover {
  background-color: #f8fafc;
  color: #011c61;
}

.config-action-menu .dropdown-item i {
  width: 20px;
  text-align: center;
  font-size: 1.1rem;
}

.config-action-menu hr {
  margin: 0.25rem 0;
  border-top: 1px solid #f1f5f9;
}

/* Modal Styles */
.config-modal {
  background: white;
  border-radius: 1rem;
}

.config-modal-header {
  padding: 1.25rem 1.5rem;
  background: linear-gradient(135deg, #011c61 0%, #022a8a 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 1rem 1rem 0 0;
}

.config-modal-title {
  margin: 0;
  font-weight: 600;
  font-size: 1.1rem;
}

.config-form-label {
  font-weight: 600;
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
  display: block;
}

.config-input {
  border-radius: 0.5rem;
  border: 1px solid #e2e8f0;
  padding: 0.6rem 0.75rem;
  transition: all 0.2s ease;
  font-weight: 500;
}

.config-input:focus {
  border-color: #011c61;
  box-shadow: 0 0 0 3px rgba(1, 28, 97, 0.1);
}

.config-modal-footer {
  padding: 1rem 1.5rem;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
}

.icon-circle {
  width: 75px;
  height: 75px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.bg-danger-light { background-color: #fff5f5; }

.color-blue-dark { color: #011c61; }
.font-weight-600 { font-weight: 600; }

.btn-xs { padding: 0.25rem 0.5rem; font-size: 0.75rem; border-radius: 4px; }
</style>

