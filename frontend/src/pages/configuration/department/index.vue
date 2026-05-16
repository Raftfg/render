<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page : bandeau moderne et arrondi -->
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-office-building"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Gestion des Départements</span>
              <span class="config-list-title-subtitle">Configurez les départements de votre structure de soins.</span>
            </div>
          </div>
        </h3>

        <div class="card config-card-shell">
          <div class="card-body config-card-body">
            <!-- Barre d’outils -->
            <div class="config-toolbar mb-3 mb-sm-4">
              <div class="config-toolbar-row">
                <button @click="openCreateModal" class="btn btn-primary btn-sm btn-new-config" type="button">
                  <i class="mdi mdi-plus mr-1"></i> Nouveau Département
                </button>
              </div>
            </div>

            <div class="table-responsive config-table-wrap">
              <table class="table table-bordered table-hover mb-0">
                <thead>
                  <tr class="config-table-head-row">
                    <th class="px-4 py-3">NOM</th>
                    <th class="px-4 py-3">DESCRIPTION</th>
                    <th class="px-4 py-3 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody class="config-table-body">
                  <tr v-if="loading">
                    <td colspan="3" class="text-center py-5">
                      <div class="spinner-border text-primary" role="status">
                        <span class="sr-only">Chargement...</span>
                      </div>
                    </td>
                  </tr>
                  <tr v-else v-for="dept in departments" :key="dept.id">
                    <td class="px-4 py-3 font-weight-600">{{ dept.name }}</td>
                    <td class="px-4 py-3 text-muted small">{{ dept.description || '—' }}</td>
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
                        <div class="dropdown-menu dropdown-menu-right config-action-menu shadow-lg">
                          <a 
                            @click="openEditModal(dept)" 
                            class="dropdown-item"
                            title="Modifier">
                            <i class="mdi mdi-pencil text-primary"></i>
                            <span>Modifier le département</span>
                          </a>
                          <hr class="m-1" />
                          <a 
                            @click="confirmDelete(dept)" 
                            class="dropdown-item text-danger"
                            title="Supprimer">
                            <i class="mdi mdi-trash-can"></i>
                            <span>Supprimer le département</span>
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="!loading && departments && departments.length === 0">
                    <td colspan="3" class="text-center py-5 text-muted">
                      Aucun département trouvé.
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
      <div class="config-modal shadow-lg">
        <div class="config-modal-header">
          <h5 class="config-modal-title">
            {{ isEditing ? 'Modifier le Département' : 'Nouveau Département' }}
          </h5>
          <button type="button" class="close text-white" @click="closeModal">&times;</button>
        </div>
        <div class="config-modal-body">
          <form @submit.prevent="saveDepartment">
            <div class="form-group mb-4">
              <label class="config-form-label">NOM DU DÉPARTEMENT <span class="text-danger">*</span></label>
              <input v-model="form.name" type="text" class="form-control config-input" placeholder="Ex: Urgences" required>
            </div>
            <div class="form-group">
              <label class="config-form-label">DESCRIPTION</label>
              <textarea v-model="form.description" class="form-control config-input" rows="3" placeholder="Informations complémentaires..."></textarea>
            </div>
          </form>
        </div>
        <div class="config-modal-footer">
          <button type="button" class="btn btn-outline-secondary px-4 mr-2" @click="closeModal" :disabled="saving">Annuler</button>
          <button @click="saveDepartment" class="btn btn-primary px-4 btn-new-config" :disabled="saving">
            <span v-if="!saving">Enregistrer</span>
            <span v-else><i class="mdi mdi-loading mdi-spin mr-1"></i>...</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { departmentService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";

export default {
  name: "DepartmentManagement",
  data() {
    return {
      departments: [],
      loading: true,
      saving: false,
      showModal: false,
      isEditing: false,
      form: {
        id: null,
        uuid: null,
        name: "",
        description: ""
      }
    };
  },
  mounted() {
    this.fetchDepartments();
  },
  methods: {
    fetchDepartments(forceRefresh = false) {
      this.loading = true;
      const params = forceRefresh ? { refresh: true } : {};
      departmentService.getAllDepartments(params)
        .then(res => {
          const data = res.data?.data || res.data;
          this.departments = Array.isArray(data) ? data : [];
        })
        .catch(err => {
          this.showToast("Erreur lors du chargement des départements", "error");
          console.error(err);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    openCreateModal() {
      this.isEditing = false;
      this.form = { id: null, uuid: null, name: "", description: "" };
      this.showModal = true;
    },
    openEditModal(dept) {
      this.isEditing = true;
      this.form = { ...dept };
      this.showModal = true;
    },
    closeModal() {
      this.showModal = false;
    },
    saveDepartment() {
      if (!this.form.name) return;
      
      this.saving = true;
      const action = this.isEditing 
        ? departmentService.updateDepartment(this.form)
        : departmentService.addDepartments(this.form);

      action
        .then(() => {
          this.showToast(this.isEditing ? "Département mis à jour" : "Département créé");
          this.closeModal();
          this.fetchDepartments(true);
        })
        .catch(err => {
          this.showToast("Erreur lors de l'enregistrement", "error");
          console.error(err);
        })
        .finally(() => {
          this.saving = false;
        });
    },
    confirmDelete(dept) {
      this.$swal({
        title: "Êtes-vous sûr ?",
        text: `Voulez-vous vraiment supprimer le département "${dept.name}" ? Cette action est irréversible.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler"
      }).then((result) => {
        if (result.isConfirmed || result.value) {
          departmentService.deleteDepartment(dept.uuid || dept.id)
            .then(() => {
              this.showToast("Département supprimé");
              this.fetchDepartments(true);
            })
            .catch(err => {
              this.showToast("Erreur lors de la suppression", "error");
              console.error(err);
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
}

.config-card-body {
  padding: 1.5rem;
}

.config-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  display: flex !important;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  transition: all 0.2s ease;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
}

.config-action-menu .dropdown-item:hover {
  background-color: #f8fafc;
  color: #011c61 !important;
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
.config-modal-backdrop {
  position: fixed;
  top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center; justify-content: center;
  z-index: 9999;
}

.config-modal {
  background: white;
  width: 500px;
  max-width: 90%;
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

.config-modal-body {
  padding: 1.5rem;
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

.font-weight-600 { font-weight: 600; }

/* Action Button Styles */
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
  display: flex !important;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  transition: all 0.2s ease;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
}

.config-action-menu .dropdown-item:hover {
  background-color: #f8fafc;
  color: #011c61 !important;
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

.table-responsive {
  overflow-x: auto;
  overflow-y: visible;
  min-height: 250px;
}
</style>
