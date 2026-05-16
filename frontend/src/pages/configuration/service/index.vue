<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page -->
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-hospital-marker text-white"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Services Médicaux</span>
              <span class="config-list-title-subtitle">Gérez la liste des services médicaux par département.</span>
            </div>
          </div>
        </h3>

        <div class="card config-card-shell">
          <div class="card-body config-card-body">
            <!-- Barre d’outils et filtres -->
            <div class="config-toolbar mb-4">
              <div class="config-toolbar-row">
                <div class="col-lg-5 col-md-6 mb-3 mb-md-0">
                    <div class="input-group input-group-sm">
                        <div class="input-group-prepend">
                            <span class="input-group-text bg-white border-right-0">
                                <i class="mdi mdi-filter-variant text-primary"></i>
                            </span>
                        </div>
                        <select v-model="filterDepartment" class="form-control border-left-0 shadow-none">
                            <option :value="null">Tous les départements</option>
                            <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                                {{ dept.name }}
                            </option>
                        </select>
                    </div>
                </div>
                <div class="config-action-wrap ml-auto">
                    <button @click="openCreateModal" class="btn btn-primary btn-sm btn-new-config" type="button">
                        <i class="mdi mdi-plus mr-1"></i> Nouveau Service
                    </button>
                </div>
              </div>
            </div>

            <div class="table-responsive config-table-wrap">
              <table class="table table-bordered table-hover mb-0">
                <thead>
                  <tr class="config-table-head-row">
                    <th class="px-4 py-3">SERVICE</th>
                    <th class="px-4 py-3">CODE</th>
                    <th class="px-4 py-3">DÉPARTEMENT</th>
                    <th class="px-4 py-3 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody class="config-table-body">
                  <tr v-if="loading">
                    <td colspan="4" class="text-center py-5">
                      <div class="spinner-border text-primary" role="status">
                        <span class="sr-only">Chargement...</span>
                      </div>
                    </td>
                  </tr>
                  <tr v-else v-for="svc in filteredServices" :key="svc.id">
                    <td class="px-4 py-3">
                        <div class="font-weight-600 color-blue-dark">{{ svc.name }}</div>
                        <div class="text-muted small">{{ svc.description || '—' }}</div>
                    </td>
                    <td class="px-4 py-3">
                        <span class="badge bg-light text-primary font-weight-bold px-3 py-2 border">
                            {{ svc.code }}
                        </span>
                    </td>
                    <td class="px-4 py-3">
                        <span class="badge badge-outline-blue rounded-pill px-3 py-2">
                           <i class="mdi mdi-office-building mr-1"></i> {{ getDepartmentName(svc.departments_id) }}
                        </span>
                    </td>
                    <td class="px-4 py-3 text-right config-action-cell">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light config-action-toggle"
                          @click.stop="toggleDropdown(svc.id)"
                        >
                          <i class="mdi mdi-dots-vertical text-dark" aria-hidden="true"></i>
                        </button>
                        <div v-if="activeDropdown === svc.id" class="dropdown-menu dropdown-menu-right config-action-menu shadow-lg show" style="display: block; position: absolute; right: 0; top: 100%; z-index: 9999;">
                          <a 
                            @click="openEditModal(svc)" 
                            class="dropdown-item"
                            title="Modifier">
                            <i class="mdi mdi-pencil text-primary"></i>
                            <span>Modifier le service</span>
                          </a>
                          <a 
                            @click="openActsModal(svc)" 
                            class="dropdown-item"
                            title="Gérer les actes">
                            <i class="mdi mdi-format-list-bulleted text-success"></i>
                            <span>Gérer les actes médicaux</span>
                          </a>
                          <hr class="m-1" />
                          <a 
                            @click="confirmDelete(svc)" 
                            class="dropdown-item text-danger"
                            title="Supprimer">
                            <i class="mdi mdi-trash-can"></i>
                            <span>Supprimer le service</span>
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="!loading && filteredServices.length === 0">
                    <td colspan="4" class="text-center py-5 text-muted font-italic">
                      Aucun service trouvé pour cette sélection.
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
      <div class="config-modal shadow-lg" style="width: 600px;">
        <div class="config-modal-header">
          <h5 class="config-modal-title">
            {{ isEditing ? 'Modifier le Service' : 'Nouveau Service' }}
          </h5>
          <button type="button" class="close text-white" @click="closeModal">&times;</button>
        </div>
        <div class="config-modal-body">
          <form @submit.prevent="saveService">
            <div class="row">
                <div class="col-md-8 form-group mb-4">
                    <label class="config-form-label">NOM DU SERVICE <span class="text-danger">*</span></label>
                    <input v-model="form.name" type="text" class="form-control config-input" placeholder="Ex: Bloc Opératoire" required>
                </div>
                <div class="col-md-4 form-group mb-4">
                    <label class="config-form-label">CODE <span class="text-danger">*</span></label>
                    <input v-model="form.code" type="text" class="form-control config-input" placeholder="Ex: BLOC" required>
                </div>
                <div class="col-12 form-group mb-4">
                     <label class="config-form-label">DÉPARTEMENT PARENT <span class="text-danger">*</span></label>
                     <select v-model="form.departments_id" class="form-control config-input" required>
                         <option :value="null" disabled>Choisir un département</option>
                         <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                             {{ dept.name }}
                         </option>
                     </select>
                </div>
                <div class="col-12 form-group mb-0">
                    <label class="config-form-label">DESCRIPTION</label>
                    <textarea v-model="form.description" class="form-control config-input" rows="3" placeholder="Informations complémentaires..."></textarea>
                </div>
            </div>
          </form>
        </div>
        <div class="config-modal-footer">
          <button type="button" class="btn btn-outline-secondary px-4 mr-2" @click="closeModal" :disabled="saving">Annuler</button>
          <button @click="saveService" class="btn btn-primary px-4 btn-new-config" :disabled="saving">
            <span v-if="!saving">Enregistrer</span>
            <span v-else><i class="mdi mdi-loading mdi-spin mr-1"></i>...</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de Gestion des Actes -->
    <div v-if="showActsModal" class="config-modal-backdrop" @click.self="closeActsModal">
      <div class="config-modal shadow-lg" style="width: 800px; max-width: 95%;">
        <div class="config-modal-header bg-success">
          <h5 class="config-modal-title">
            Actes Médicaux : {{ selectedService?.name }}
          </h5>
          <button type="button" class="close text-white" @click="closeActsModal">&times;</button>
        </div>
        <div class="config-modal-body" style="max-height: 70vh; overflow-y: auto;">
          <!-- Formulaire d'ajout rapide -->
          <div class="card mb-4 border-success">
            <div class="card-body p-3">
              <h6 class="mb-3 font-weight-bold">Ajouter un nouvel acte</h6>
              <div class="row align-items-end">
                <div class="col-md-5 form-group mb-0">
                  <label class="config-form-label">DÉSIGNATION <span class="text-danger">*</span></label>
                  <input v-model="actForm.designation" type="text" class="form-control config-input" placeholder="Ex: Consultation Générale">
                </div>
                <div class="col-md-3 form-group mb-0">
                  <label class="config-form-label">PRIX (FCFA) <span class="text-danger">*</span></label>
                  <input v-model="actForm.price" type="number" class="form-control config-input" placeholder="0">
                </div>
                <div class="col-md-2 form-group mb-0">
                  <label class="config-form-label">TYPE <span class="text-danger">*</span></label>
                  <select v-model="actForm.type_medical_acts_id" class="form-control config-input">
                    <option v-for="type in actTypes" :key="type.id" :value="type.id">{{ type.designation }}</option>
                  </select>
                </div>
                <div class="col-md-2">
                  <button @click="addMedicalAct" class="btn btn-success btn-block" :disabled="addingAct">
                    <i class="mdi mdi-plus"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Liste des actes -->
          <div class="table-responsive">
            <table class="table table-sm table-hover">
              <thead class="bg-light">
                <tr>
                  <th>CODE</th>
                  <th>DÉSIGNATION</th>
                  <th>PRIX</th>
                  <th class="text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loadingActs">
                  <td colspan="4" class="text-center py-3">Chargement...</td>
                </tr>
                <tr v-else v-for="act in currentActs" :key="act.id">
                  <td><span class="badge badge-light border">{{ act.code }}</span></td>
                  <td>{{ act.designation }}</td>
                  <td>{{ formatPrice(act.price) }} FCFA</td>
                  <td class="text-right">
                    <button @click="deleteAct(act.id)" class="btn btn-link text-danger p-0">
                      <i class="mdi mdi-delete"></i>
                    </button>
                  </td>
                </tr>
                <tr v-if="!loadingActs && currentActs.length === 0">
                  <td colspan="4" class="text-center py-3 text-muted">Aucun acte configuré pour ce service.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="config-modal-footer">
          <button type="button" class="btn btn-secondary px-4" @click="closeActsModal">Fermer</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import Axios from "@/_services/caller.services";
import { POSITION } from "vue-toastification";

export default {
  name: "ServiceManagement",
  data() {
    return {
      services: [],
      departments: [],
      filterDepartment: null,
      loading: true,
      saving: false,
      showModal: false,
      isEditing: false,
      form: {
        id: null,
        uuid: null,
        name: "",
        code: "",
        description: "",
        departments_id: null
      },
      // Actes Médicaux
      showActsModal: false,
      loadingActs: false,
      addingAct: false,
      selectedService: null,
      currentActs: [],
      actTypes: [],
      actForm: {
        designation: "",
        price: 0,
        type_medical_acts_id: null,
        code: ""
      },
      activeDropdown: null
    };
  },
  computed: {
     filteredServices() {
       if (!this.filterDepartment) return this.services;
       return this.services.filter(s => s.departments_id === this.filterDepartment || (s.departments && s.departments.id === this.filterDepartment));
     }
  },
  mounted() {
    this.loadInitialData();
    this.loadActTypes();
    // Fermer le dropdown si on clique ailleurs
    document.addEventListener('click', () => {
      this.activeDropdown = null;
    });
  },
  methods: {
    async loadInitialData(forceRefresh = false) {
      this.loading = true;
      try {
        const [deptRes, servRes] = await Promise.all([
          Axios.get("/administration/departments"),
          Axios.get("/administration/services")
        ]);
        this.departments = deptRes.data.data || [];
        this.services = servRes.data.data || [];
      } catch (err) {
        console.error("Erreur lors du chargement des données", err);
        this.showToast("Erreur de chargement", "error");
      } finally {
        this.loading = false;
      }
    },
    getDepartmentName(id) {
      const dept = this.departments.find(d => d.id === id);
      return dept ? dept.name : "Non défini";
    },
    openCreateModal() {
      this.isEditing = false;
      this.form = { id: null, name: "", code: "", description: "", departments_id: null };
      this.showModal = true;
    },
    openEditModal(svc) {
      this.activeDropdown = null;
      this.isEditing = true;
      this.form = { ...svc };
      this.showModal = true;
    },
    closeModal() {
      this.showModal = false;
    },
    saveService() {
      this.saving = true;
      const url = "/administration/services";
      Axios.post(url, this.form)
        .then(() => {
          this.showToast(this.isEditing ? "Service mis à jour" : "Service créé");
          this.closeModal();
          this.loadInitialData(true);
        })
        .finally(() => {
          this.saving = false;
        });
    },
    confirmDelete(svc) {
      this.activeDropdown = null;
      this.$swal({
        title: "Êtes-vous sûr ?",
        text: `Supprimer le service "${svc.name}" ?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler"
      }).then((result) => {
        if (result.isConfirmed || result.value) {
          const url = "/administration/services/delete";
          Axios.post(url, { id: svc.id })
            .then(() => {
              this.showToast("Service supprimé");
              this.loadInitialData(true);
            });
        }
      });
    },

    // Méthodes pour la gestion des actes
    loadActTypes() {
      const url = "/administration/typesactes";
      Axios.get(url).then(res => {
        this.actTypes = res.data.data || [];
        if (this.actTypes.length > 0 && !this.actForm.type_medical_acts_id) {
          this.actForm.type_medical_acts_id = this.actTypes[0].id;
        }
      });
    },
    toggleDropdown(id) {
      this.activeDropdown = (this.activeDropdown === id) ? null : id;
    },
    openActsModal(svc) {
      this.activeDropdown = null;
      this.selectedService = svc;
      this.showActsModal = true;
      this.fetchActsByService(svc.id);
      this.loadActTypes();
    },
    closeActsModal() {
      this.showActsModal = false;
      this.currentActs = [];
    },
    fetchActsByService(serviceId, refresh = false) {
      if (!serviceId) return;
      this.loadingActs = true;
      const url = `/administration/services/actes/${serviceId}`;
      const config = refresh ? { params: { refresh: true } } : {};
      
      Axios.get(url, config)
        .then(res => {
          this.currentActs = res.data.data || [];
        })
        .finally(() => {
          this.loadingActs = false;
        });
    },
    async addMedicalAct() {
      if (!this.actForm.designation || !this.actForm.price || !this.actForm.type_medical_acts_id) {
        this.showToast("Veuillez remplir tous les champs, y compris le TYPE", "warning");
        return;
      }
      this.addingAct = true;
      try {
        const codeUrl = `/administration/actes/lastcode/${this.selectedService.id}`;
        const codeRes = await Axios.get(codeUrl);
        const autoCode = codeRes.data.data;

        const payload = {
          ...this.actForm,
          code: autoCode,
          services_id: this.selectedService.id
        };
        const response = await Axios.post("/administration/actes", payload);
        const newAct = response.data.data || response.data;

        this.showToast("Acte ajouté avec succès");
        this.actForm.designation = "";
        this.actForm.price = 0;
        
        // OPTIMISATION: Ajouter l'acte localement pour un affichage instantané
        if (newAct && newAct.id) {
          this.currentActs.unshift(newAct);
        }
        
        // Rafraîchir quand même la liste complète en arrière-plan
        this.fetchActsByService(this.selectedService.id, true);
      } catch (err) {
        this.showToast("Erreur lors de l'ajout", "error");
      } finally {
        this.addingAct = false;
      }
    },
    deleteAct(id) {
      this.$swal({
        title: "Supprimer l'acte ?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Supprimer"
      }).then(res => {
        if (res.isConfirmed || res.value) {
          Axios.post("/administration/actes/delete", { id }).then(() => {
            this.showToast("Acte supprimé");
            this.fetchActsByService(this.selectedService.id, true); // Forcer le refresh
          });
        }
      });
    },
    formatPrice(price) {
      return new Intl.NumberFormat('fr-FR').format(price);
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
  width: 100%;
}

.config-toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1rem;
}

.config-filter-wrap {
  flex: 0 0 300px;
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

.badge-outline-blue {
    color: #011c61;
    border: 1px solid rgba(1, 28, 97, 0.3);
    background: rgba(1, 28, 97, 0.02);
}

.color-blue-dark { color: #011c61; }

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

.table-responsive {
  overflow-x: auto !important;
  overflow-y: visible !important;
  padding-bottom: 60px; /* Espace pour le menu en bas de liste */
}

.config-table-wrap {
  overflow: visible !important;
}
</style>
