<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page -->
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-truck-delivery text-white"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Gestion des Fournisseurs</span>
              <span class="config-list-title-subtitle">Répertoire des partenaires et fournisseurs de stock.</span>
            </div>
          </div>
        </h3>

        <div class="card config-card-shell">
          <div class="card-body config-card-body">
            <!-- Barre d’outils -->
            <div class="config-toolbar mb-4">
              <div class="config-toolbar-row justify-content-between w-100">
                <div class="config-title-inline">
                    <h4 class="font-weight-600 color-blue-dark mb-0">Liste des fournisseurs</h4>
                </div>
                <button
                  type="button"
                  class="btn btn-primary btn-sm btn-new-config"
                  data-toggle="modal" 
                  data-target="#addSupplierModal"
                  @click="clearData">
                  <i class="mdi mdi-plus-circle mr-1"></i>
                  Nouveau Fournisseur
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
                    <th class="px-4 py-3">FOURNISSEUR</th>
                    <th class="px-4 py-3 text-center" style="width: 160px;">CONTACT</th>
                    <th class="px-4 py-3 text-center" style="width: 100px;">MARGE</th>
                    <th class="px-4 py-3">ADRESSE / EMAIL</th>
                    <th class="px-4 py-3 text-right" style="width: 100px;">ACTIONS</th>
                  </tr>
                </thead>
                <tbody class="config-table-body">
                  <tr v-for="(supplier, index) in suppliers" :key="resolveSupplierId(supplier)">
                    <td class="px-4 py-3 font-weight-600 text-muted">{{ index + 1 }}</td>
                    <td class="px-4 py-3">
                      <div class="d-flex align-items-center">
                        <div class="config-item-icon mr-3">
                          <i class="mdi mdi-office-building color-blue-dark"></i>
                        </div>
                        <div>
                          <span class="font-weight-600 color-blue-dark d-block text-uppercase">{{ supplier.name }}</span>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-3 text-center">
                      <span class="badge rounded-pill px-3 py-2" style="background-color: rgba(1, 28, 97, 0.1); color: #011c61; border: 1px solid rgba(1, 28, 97, 0.1); font-weight: 600;">
                        <i class="mdi mdi-phone mr-1"></i>
                        +{{ supplier.dial_code }} {{ supplier.phone_number }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-center">
                      <span class="color-blue-dark font-weight-600">{{ supplier.profit_margin }}%</span>
                    </td>
                    <td class="px-4 py-3">
                      <div class="small text-muted d-block mb-1">
                        <i class="mdi mdi-map-marker-outline mr-1"></i> {{ supplier.address || 'N/A' }}
                      </div>
                      <div class="small text-muted d-block">
                        <i class="mdi mdi-email-outline mr-1"></i> {{ supplier.email || 'N/A' }}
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
                            @click="preparingForSupplierUpdate(resolveSupplierId(supplier))" 
                            class="dropdown-item"
                            title="Modifier"
                            data-toggle="modal" 
                            data-target="#updateSupplierModal">
                            <i class="mdi mdi-pencil text-primary"></i>
                            <span>Modifier les informations</span>
                          </a>
                          <hr class="m-1" />
                          <a 
                            @click="supprimer(index)" 
                            class="dropdown-item text-danger"
                            title="Supprimer">
                            <i class="mdi mdi-delete"></i>
                            <span>Supprimer le fournisseur</span>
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

    <!-- Modal Ajouter -->
    <div class="modal fade" id="addSupplierModal" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
        <div class="config-modal shadow-lg" style="width: 100%;">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-plus-box mr-2"></i> Nouveau Fournisseur
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="createSupplier">
              <div class="row">
                <div class="col-md-12">
                   <div class="form-group mb-4">
                    <label class="config-form-label">NOM COMPLET / RAISON SOCIALE <span class="text-danger">*</span></label>
                    <input v-model="supplier.name" type="text" class="form-control config-input text-uppercase" :class="{ 'is-invalid': formErrors.name.haveError }" required placeholder="Ex: PHARMACIE CENTRALE">
                    <div class="invalid-feedback" v-if="formErrors.name.haveError">{{ formErrors.name.message }}</div>
                  </div>
                </div>

                <div class="col-md-7">
                  <div class="form-group mb-4">
                    <label class="config-form-label">TÉLÉPHONE <span class="text-danger">*</span></label>
                    <vue-tel-input 
                      v-model="supplier.phone_number"
                      :input-options="{ placeholder: '01 00 00 00 00', styleClasses: ['form-control', 'config-input', formErrors.phone_number.haveError ? 'is-invalid' : ''] }"
                      :defaultCountry="'BJ'"
                      @country-changed="countryChanged"
                      @input="handlePhoneNumberInput"
                    ></vue-tel-input>
                    <div class="small text-danger mt-1" v-if="formErrors.phone_number.haveError">{{ formErrors.phone_number.message }}</div>
                  </div>
                </div>

                <div class="col-md-5">
                  <div class="form-group mb-4">
                    <label class="config-form-label">MARGE (%) <span class="text-danger">*</span></label>
                    <input v-model="supplier.profit_margin" type="number" class="form-control config-input" :class="{ 'is-invalid': formErrors.profit_margin.haveError }" step="0.01" min="0" max="100" required>
                  </div>
                </div>

                <div class="col-md-12">
                  <div class="form-group mb-4">
                    <label class="config-form-label">EMAIL</label>
                    <input v-model="supplier.email" type="email" class="form-control config-input" :class="{ 'is-invalid': formErrors.email.haveError }" placeholder="Ex: contact@fournisseur.com">
                  </div>
                </div>

                <div class="col-md-12">
                  <div class="form-group mb-4">
                    <label class="config-form-label">ADRESSE</label>
                    <textarea v-model="supplier.address" class="form-control config-input" rows="2" placeholder="Adresse complète..."></textarea>
                  </div>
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
    <div class="modal fade" id="updateSupplierModal" role="dialog" aria-hidden="true" data-backdrop="static">
      <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
        <div class="config-modal shadow-lg" style="width: 100%;">
          <div class="config-modal-header py-3 px-4">
            <h5 class="config-modal-title">
              <i class="mdi mdi-pencil-box mr-2"></i> Modification du Fournisseur
            </h5>
            <button type="button" class="close text-white" data-dismiss="modal" aria-label="Close" @click="clearData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="config-modal-body p-4">
            <form @submit.prevent="updateSupplier">
              <div class="row">
                <div class="col-md-12">
                  <div class="form-group mb-4">
                    <label class="config-form-label">NOM COMPLET <span class="text-danger">*</span></label>
                    <input v-model="supplier.name" type="text" class="form-control config-input text-uppercase" :class="{ 'is-invalid': formErrors.name.haveError }" required>
                  </div>
                </div>
                
                <div class="col-md-7">
                  <div class="form-group mb-4">
                    <label class="config-form-label">TÉLÉPHONE <span class="text-danger">*</span></label>
                    <vue-tel-input 
                      v-model="supplier.phone_number"
                      :input-options="{ placeholder: '01 00 00 00 00', styleClasses: ['form-control', 'config-input'] }"
                      @country-changed="countryChanged"
                      @input="handlePhoneNumberInput"
                    ></vue-tel-input>
                  </div>
                </div>

                <div class="col-md-5">
                   <div class="form-group mb-4">
                    <label class="config-form-label">MARGE (%) <span class="text-danger">*</span></label>
                    <input v-model="supplier.profit_margin" type="number" class="form-control config-input" step="0.01" min="0" max="100" required>
                  </div>
                </div>

                <div class="col-md-12">
                   <div class="form-group mb-4">
                    <label class="config-form-label">EMAIL</label>
                    <input v-model="supplier.email" type="email" class="form-control config-input">
                  </div>
                </div>

                <div class="col-md-12">
                   <div class="form-group mb-4">
                    <label class="config-form-label">ADRESSE</label>
                    <textarea v-model="supplier.address" class="form-control config-input" rows="2"></textarea>
                  </div>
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
            <h4 class="font-weight-600 mb-3">Supprimer le fournisseur ?</h4>
            <p class="text-muted px-3">
              Êtes-vous sûr de vouloir supprimer <strong class="color-blue-dark">{{ deleteName }}</strong> ? Cette action est irréversible.
            </p>
            <div class="d-flex justify-content-center mt-4">
              <button type="button" class="btn btn-light px-4 mr-3 rounded-pill" data-dismiss="modal">Annuler</button>
              <button type="button" class="btn btn-danger px-4 rounded-pill" @click="confirmDelete">Confirmer la suppression</button>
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

import { VueTelInput } from 'vue-tel-input';
import { supplierService } from "@/_services";
import cacheService from "@/_services/cache.service";
import { POSITION } from "vue-toastification";

export default {
  name: "list-supplier",
  components: { VueTelInput },
  data() {
    return {
      suppliers: [],
      supplier: {
        uuid: null,
        name: "",
        dial_code: "229",
        phone_number: "",
        email: "",
        address: "",
        profit_margin: "",
      },
      deleteIndex: null,
      deleteName: "",
      table: null,
      formErrors: { 
        name: { haveError: false, message: "" },
        phone_number: { haveError: false, message: "" },
        email: { haveError: false, message: "" },
        address: { haveError: false, message: "" },
        profit_margin: { haveError: false, message: "" },
      },
    };
  },
  mounted() {
    this.refreshSuppliers();
  },
  methods: {
    resolveSupplierId(supplier) {
      return supplier && (supplier.uuid || supplier.id);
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
    countryChanged(country) {
      if (country) this.supplier.dial_code = country.dialCode;
    },
    refreshSuppliers() {
      supplierService.getAllSuppliers().then((res) => {
        this.suppliers = res && res.data && res.data.data ? res.data.data : [];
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
          columnDefs: [{ orderable: false, targets: 5 }]
        });
      });
    },
    clearSupplierData() {
      this.supplier = {
        uuid: null,
        name: "",
        dial_code: "229",
        phone_number: "",
        email: "",
        address: "",
        profit_margin: "",
      };
    },
    preparingForSupplierUpdate(uuid) {
      this.clearSupplierError();
      const supplierId = uuid;
      supplierService.getSupplier(supplierId).then((res) => {
        this.supplier = res.data.data;
        this.supplier.uuid = this.supplier.uuid || supplierId;
        this.supplier.id = this.supplier.id || supplierId;
      });
    },
    clearSupplierError() {
      this.formErrors = { 
        name: { haveError: false, message: "" },
        phone_number: { haveError: false, message: "" },
        email: { haveError: false, message: "" },
        address: { haveError: false, message: "" },
        profit_margin: { haveError: false, message: "" },
      };
    },
    clearData() {
      this.clearSupplierData();
      this.clearSupplierError();
    },
    handlePhoneNumberInput(formattedNumber, phoneObject) {
      if (phoneObject) {
        let isValid = phoneObject.valid;
        
        // Manual override for Benin (BJ) 10-digit standard
        const isBenin = phoneObject.country && (phoneObject.country.iso2 === 'BJ' || phoneObject.country.iso2 === 'bj');
        if (isBenin) {
          const rawDigits = formattedNumber.replace(/[^0-9]/g, '');
          // Allow 10 digits starting with 01, or 13 digits starting with 22901
          if ((rawDigits.length === 10 && rawDigits.startsWith('01')) || 
              (rawDigits.length === 13 && rawDigits.startsWith('22901'))) {
            isValid = true;
          }
        }

        this.formErrors.phone_number.haveError = !isValid;
        if (isValid) {
          let national = formattedNumber.replace(/[^0-9]/g, '');
          if (national.startsWith('229')) {
            national = national.substring(3);
          }
          
          // Special case for Benin (BJ): If the number is 9 digits and starts with '1', 
          // it means the leading '0' was stripped by the library's formatting.
          if (isBenin && national.length === 9 && national.startsWith('1')) {
            national = '0' + national;
          }

          this.supplier.phone_number = national;
          this.supplier.dial_code = phoneObject.countryCallingCode || "229";
          this.formErrors.phone_number.message = "";
        } else {
          this.formErrors.phone_number.message = "Format invalide : 10 chiffres commençant par 01 requis";
        }
      }
    },
    createSupplier() {
      if (this.formErrors.phone_number.haveError) return;
      this.clearSupplierError();
      
      supplierService.addSupplier(this.supplier)
        .then((res) => {
          const created = res && res.data && res.data.data ? res.data.data : null;
          const createdId = this.resolveSupplierId(created);
          if (created && createdId) {
            this.suppliers = [created, ...this.suppliers.filter((item) => this.resolveSupplierId(item) !== createdId)];
            this.rebuildTable();
          } else {
            this.refreshSuppliers();
          }
          cacheService.remove('/suppliers');
          this.closeModal("#addSupplierModal");
          this.showToast("Fournisseur ajouté avec succès !", "success");
          this.clearData();
        })
        .catch((error) => this.handleApiErrors(error));
    },
    updateSupplier() {
      if (this.formErrors.phone_number.haveError) return;
      this.clearSupplierError();
      const payload = { ...this.supplier };

      supplierService.updateSupplier(payload)
        .then((res) => {
          const updated = res && res.data && res.data.data ? res.data.data : null;
          const updatedId = this.resolveSupplierId(updated);
          if (updated && updatedId) {
            const index = this.suppliers.findIndex((item) => this.resolveSupplierId(item) === updatedId);
            if (index !== -1) {
              this.suppliers.splice(index, 1, updated);
            } else {
              this.suppliers = [updated, ...this.suppliers];
            }
            this.rebuildTable();
          } else {
            const payloadId = this.resolveSupplierId(payload);
            if (payloadId) {
              const index = this.suppliers.findIndex((item) => this.resolveSupplierId(item) === payloadId);
              if (index !== -1) {
                this.suppliers.splice(index, 1, { ...payload });
                this.rebuildTable();
              } else {
                this.refreshSuppliers();
              }
            } else {
              this.refreshSuppliers();
            }
          }
          cacheService.remove('/suppliers');
          this.closeModal("#updateSupplierModal");
          this.showToast("Données mises à jour !", "success");
          this.clearData();
        })
        .catch((error) => this.handleApiErrors(error));
    },
    handleApiErrors(error) {
      if (error.response && error.response.data && error.response.data.errors) {
        const errors = error.response.data.errors;
        Object.keys(errors).forEach(key => {
          if (this.formErrors[key]) {
            this.formErrors[key].message = errors[key][0];
            this.formErrors[key].haveError = true;
          }
        });
      }
    },
    supprimer(index) {
      this.deleteIndex = index;
      this.deleteName = this.suppliers[index].name;
      $("#confirmDeleteModal").modal("show");
    },
    confirmDelete() {
      const index = this.deleteIndex;
      if (index !== null) {
        const supplierId = this.resolveSupplierId(this.suppliers[index]);
        if (!supplierId) {
          this.showToast("Fournisseur introuvable.", "error");
          return;
        }
        supplierService.deleteSupplier(supplierId)
          .then(() => {
            this.suppliers.splice(index, 1);
            this.rebuildTable();
            cacheService.remove('/suppliers');
            this.showToast("Fournisseur supprimé", "success");
            this.closeModal("#confirmDeleteModal");
          })
          .catch(() => this.showToast("Erreur lors de la suppression", "error"));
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
@import '../../../../../node_modules/vue-tel-input/dist/vue-tel-input.css';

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
  width: 42px;
  height: 42px;
  background-color: #f0f7ff;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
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

/* Custom Tel Input overrides */
:deep(.vue-tel-input) {
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
}

:deep(.vti__dropdown-list) {
  z-index: 2000 !important;
}

:deep(.vti__input) {
  background-color: transparent !important;
  font-weight: 500;
}

.icon-circle {
  width: 70px;
  height: 70px;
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



