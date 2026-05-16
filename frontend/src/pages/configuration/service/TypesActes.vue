<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-format-list-bulleted-type text-white"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Types d'actes médicaux</span>
              <span class="config-list-title-subtitle">Gérez les catégories d'actes (Consultation, Labo, Radio, etc.)</span>
            </div>
          </div>
        </h3>

        <div class="card config-card-shell">
          <div class="card-body config-card-body">
            <div class="config-toolbar mb-4">
              <div class="config-toolbar-row">
                <div class="config-action-wrap ml-auto">
                    <button @click="openCreateModal" class="btn btn-primary btn-sm btn-new-config" type="button">
                        <i class="mdi mdi-plus mr-1"></i> Nouveau Type
                    </button>
                </div>
              </div>
            </div>

            <div class="table-responsive config-table-wrap" style="overflow: visible !important;">
              <table class="table table-bordered table-hover mb-0">
                <thead>
                  <tr class="config-table-head-row">
                    <th class="px-4 py-3">LIBELLÉ</th>
                    <th class="px-4 py-3 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody class="config-table-body">
                  <tr v-if="loading">
                    <td colspan="2" class="text-center py-5">
                      <div class="spinner-border text-primary" role="status">
                        <span class="sr-only">Chargement...</span>
                      </div>
                    </td>
                  </tr>
                  <tr v-else v-for="type in types" :key="type.id">
                    <td class="px-4 py-3">
                        <div class="font-weight-600 color-blue-dark">{{ type.designation }}</div>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <div class="btn-group btn-group-sm dropdown" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light config-action-toggle"
                          @click.stop="activeDropdown = (activeDropdown === type.id ? null : type.id)"
                        >
                          <i class="mdi mdi-dots-vertical text-dark"></i>
                        </button>
                        <div v-if="activeDropdown === type.id" class="dropdown-menu dropdown-menu-right show shadow-lg" style="display: block; position: absolute; right: 0; top: 100%; z-index: 9999;">
                          <a @click="openEditModal(type)" class="dropdown-item">
                            <i class="mdi mdi-pencil text-primary"></i> Modifier
                          </a>
                          <hr class="m-1" />
                          <a @click="confirmDelete(type)" class="dropdown-item text-danger">
                            <i class="mdi mdi-trash-can"></i> Supprimer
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

    <!-- Modal de Création / Modification -->
    <div v-if="showModal" class="config-modal-backdrop" @click.self="closeModal">
      <div class="config-modal shadow-lg" style="width: 500px;">
        <div class="config-modal-header">
          <h5 class="config-modal-title">
            {{ isEditing ? 'Modifier le Type' : 'Nouveau Type d\'acte' }}
          </h5>
          <button type="button" class="close text-white" @click="closeModal">&times;</button>
        </div>
        <div class="config-modal-body">
          <form @submit.prevent="saveType">
            <div class="form-group mb-4">
                <label class="config-form-label">LIBELLÉ DU TYPE <span class="text-danger">*</span></label>
                <input v-model="form.designation" type="text" class="form-control config-input" placeholder="Ex: Laboratoire" required>
            </div>
          </form>
        </div>
        <div class="config-modal-footer">
          <button type="button" class="btn btn-outline-secondary px-4 mr-2" @click="closeModal" :disabled="saving">Annuler</button>
          <button @click="saveType" class="btn btn-primary px-4 btn-new-config" :disabled="saving">
            <span v-if="!saving">Enregistrer</span>
            <span v-else><i class="mdi mdi-loading mdi-spin mr-1"></i>...</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import Axios from "@/_services/caller.services";
import { POSITION } from "vue-toastification";

export default {
  name: "TypeMedicalActManagement",
  data() {
    return {
      types: [],
      loading: true,
      saving: false,
      showModal: false,
      isEditing: false,
      activeDropdown: null,
      form: {
        id: null,
        designation: ""
      }
    };
  },
  mounted() {
    this.fetchTypes();
    document.addEventListener('click', () => { this.activeDropdown = null; });
  },
  methods: {
    fetchTypes() {
      this.loading = true;
      const url = "/administration/typesactes";
      Axios.get(url)
        .then(res => {
          this.types = res.data.data;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    openCreateModal() {
      this.isEditing = false;
      this.form = { id: null, designation: "" };
      this.showModal = true;
    },
    openEditModal(type) {
      this.isEditing = true;
      this.activeDropdown = null;
      this.form = { ...type };
      this.showModal = true;
    },
    closeModal() {
      this.showModal = false;
    },
    saveType() {
      if (!this.form.designation) return;
      this.saving = true;
      const url = "/administration/typesactes";
      Axios.post(url, this.form)
        .then(() => {
          this.showToast(this.isEditing ? "Type mis à jour" : "Type créé");
          this.closeModal();
          this.fetchTypes();
        })
        .finally(() => {
          this.saving = false;
        });
    },
    confirmDelete(type) {
      this.activeDropdown = null;
      this.$swal({
        title: "Êtes-vous sûr ?",
        text: `Supprimer le type "${type.designation}" ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler"
      }).then((result) => {
        if (result.isConfirmed || result.value) {
          const url = "/administration/typesactes/delete";
          Axios.post(url, { id: type.id })
            .then(() => {
              this.showToast("Type supprimé");
              this.fetchTypes();
            });
        }
      });
    },
    showToast(message, type = "success") {
      this.$toast[type](message, {
        position: POSITION.TOP_RIGHT,
        timeout: 3000
      });
    }
  }
};
</script>

<style scoped>
.config-list-page { 
  padding: 1rem; 
  background: radial-gradient(circle at top left, #f0f9ff 0, #f9fafb 40%, #ffffff 100%);
}
.config-list-title { 
  background-color: #011c61 !important; 
  border-radius: 1rem; 
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
}
.config-list-title-main { display: flex; align-items: center; gap: 0.9rem; }
.config-list-title-icon { width: 2.5rem; height: 2.5rem; border-radius: 999px; background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; }
.config-list-title-text { display: flex; flex-direction: column; }
.config-list-title-label { font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
.config-list-title-subtitle { font-size: 0.85rem; opacity: 0.9; }

.config-card-shell { border-radius: 1rem; border: 1px solid rgba(148,163,184,0.35); box-shadow: 0 18px 45px rgba(15,23,42,0.12); }
.btn-new-config { border-radius: 999px; background-color: #011c61; border: none; font-weight: 600; padding: 0.5rem 1.5rem; transition: all 0.3s; }
.btn-new-config:hover { background-color: #022a8a; transform: translateY(-1px); }

.config-modal-backdrop { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15,23,42,0.4); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.config-modal { background: white; border-radius: 1rem; overflow: hidden; }
.config-modal-header { padding: 1.25rem 1.5rem; background: linear-gradient(135deg, #011c61 0%, #022a8a 100%); color: white; display: flex; justify-content: space-between; align-items: center; }
.config-modal-body { padding: 1.5rem; }
.config-modal-footer { padding: 1rem; background: #f8fafc; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; }

.config-form-label { font-weight: 600; font-size: 0.75rem; color: #64748b; text-transform: uppercase; margin-bottom: 0.5rem; display: block; }
.config-input { border-radius: 0.5rem; border: 1px solid #e2e8f0; padding: 0.6rem; width: 100%; transition: all 0.2s; }
.config-input:focus { border-color: #011c61; box-shadow: 0 0 0 3px rgba(1,28,97,0.1); outline: none; }

.color-blue-dark { color: #011c61; }
.font-weight-600 { font-weight: 600; }

.config-action-toggle { border-radius: 999px; padding: 0.25rem 0.5rem; border: 1px solid rgba(148,163,184,0.5); background: white; }
.config-action-toggle:hover { background: rgba(1,28,97,0.05); border-color: #011c61; }
</style>
