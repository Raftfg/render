<template>
  <section class="container-scroller acts-management-page">
    <div class="row">
      <div class="col-lg-10 mx-auto grid-margin mt-3">
        <h3
          class="card-title text-white rounded p-3 mb-3 text-center header-gradient shadow-sm"
        >
          <i class="mdi mdi-file-document-edit mr-2"></i>
          Gestion des Actes Médicaux - {{ service.name || 'Chargement...' }}
        </h3>

        <div class="card main-card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h4 class="card-subtitle text-dark font-weight-bold">
                {{ actes.length }} Actes répertoriés
                <div v-if="servicesSpinner" class="spinner-border spinner-border-sm text-primary ml-2" role="status">
                  <span class="sr-only">Chargement...</span>
                </div>
              </h4>
              <div class="d-flex gap-2">
                <button @click="$router.go(-1)" class="btn btn-outline-secondary rounded-pill px-4 mr-2">
                  <i class="mdi mdi-arrow-left mr-1"></i> Retour
                </button>
                <button @click="toggleForm" class="btn btn-primary rounded-pill px-4 shadow-sm">
                  <i class="mdi" :class="showform ? 'mdi-close' : 'mdi-plus'"></i>
                  {{ showform ? 'Annuler' : 'Ajouter un acte' }}
                </button>
              </div>
            </div>

            <!-- Formulaire d'ajout -->
            <transition name="slide-fade">
              <div v-if="showform" class="p-4 mb-4 bg-light rounded border-left-blue form-container">
                <h5 class="mb-3 text-primary font-weight-bold">Nouvel Acte Médical</h5>
                <form @submit.prevent="saveActe" class="row align-items-end">
                  <div class="form-group col-md-2">
                    <label class="small font-weight-bold">Code</label>
                    <input readonly v-model="acte.code" type="text" class="form-control rounded-pill bg-white" placeholder="Auto">
                  </div>
                  <div class="form-group col-md-4">
                    <label class="small font-weight-bold">Désignation *</label>
                    <input required v-model="acte.designation" type="text" class="form-control rounded-pill" placeholder="Nom de l'acte">
                  </div>
                  <div class="form-group col-md-2">
                    <label class="small font-weight-bold">Prix Unitaire *</label>
                    <div class="input-group">
                      <input required v-model="acte.price" type="number" min="0" class="form-control rounded-pill-left" placeholder="Prix">
                      <div class="input-group-append">
                        <span class="input-group-text rounded-pill-right bg-white border-left-0">CFA</span>
                      </div>
                    </div>
                  </div>
                  <div class="form-group col-md-2">
                    <label class="small font-weight-bold">Type d'acte *</label>
                    <select required class="form-control rounded-pill" v-model="acte.type_medical_acts_id">
                      <option disabled value="">Choisir...</option>
                      <option v-for="type in typeactes" :value="type.id" :key="type.id">{{ type.designation }}</option>
                    </select>
                  </div>
                  <div class="form-group col-md-2">
                    <button type="submit" class="btn btn-success btn-block rounded-pill" :disabled="servicesSpinner">
                      <i class="mdi mdi-check mr-1"></i> Valider
                    </button>
                  </div>
                </form>
              </div>
            </transition>

            <div class="table-responsive">
              <table class="table table-hover custom-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Désignation</th>
                    <th class="text-right">Prix Unitaire</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="actes.length === 0 && !servicesSpinner">
                    <td colspan="4" class="text-center py-5 text-muted">
                      <p>Aucun acte défini pour ce service.</p>
                    </td>
                  </tr>
                  <tr v-for="item in paginatedActes" :key="item.id || item.uuid">
                    <td><span class="badge badge-primary font-weight-bold px-3 py-2 shadow-none">{{ item.code }}</span></td>
                    <td class="font-weight-medium text-dark">{{ item.designation }}</td>
                    <td class="text-right font-weight-bold text-primary">{{ formatPrice(item.price) }}</td>
                    <td class="text-right">
                      <button @click="deleteActes(item)" class="btn btn-outline-danger btn-sm rounded-circle border-0 action-btn-hover" title="Supprimer">
                        <i class="mdi mdi-delete mdi-18px"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination Control -->
            <div class="d-flex justify-content-between align-items-center mt-4">
              <div class="text-muted small">
                Affichage de {{ (currentPage - 1) * perPage + 1 }} à {{ Math.min(currentPage * perPage, actes.length) }} sur {{ actes.length }} actes
              </div>
              <b-pagination
                v-model="currentPage"
                :total-rows="actes.length"
                :per-page="perPage"
                align="right"
                size="sm"
                class="my-0 custom-pagination"
              ></b-pagination>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import Axios from "@/_services/caller.services";
import cacheService from "@/_services/cache.service";

export default {
  name: "MedicalActsManagement",
  props: ["services_id"],
  data() {
    return {
      showform: false,
      servicesSpinner: false,
      actes: [],
      typeactes: [],
      service: "",
      perPage: 10,
      currentPage: 1,
      acte: {
        code: "",
        designation: "",
        price: "",
        type_medical_acts_id: ""
      }
    };
  },
  computed: {
    paginatedActes() {
      const start = (this.currentPage - 1) * this.perPage;
      return this.actes.slice(start, start + this.perPage);
    }
  },
  mounted() {
    this.fetchMedicalsActsByService();
    this.fetchTypeActes();
  },
  methods: {
    toggleForm() {
      this.showform = !this.showform;
      if (this.showform) {
        this.getLasCodeActe();
      }
    },
    async fetchTypeActes() {
      try {
        const res = await Axios.get("/administration/typesactes");
        this.typeactes = res.data.data;
      } catch (error) {
        console.error("Erreur types actes:", error);
      }
    },
    async fetchMedicalsActsByService() {
      this.servicesSpinner = true;
      try {
        const res = await Axios.get("/actes-by-services/" + this.services_id);
        this.actes = res.data.data || [];
        this.service = res.data.service || { name: "Service" };
      } catch (error) {
        console.error("Erreur chargement actes:", error);
      } finally {
        this.servicesSpinner = false;
      }
    },
    async getLasCodeActe() {
      try {
        const res = await Axios.get("/administration/actes/lastcode/" + this.services_id);
        this.acte.code = res.data.data;
      } catch (error) {
        console.error("Erreur code acte:", error);
      }
    },
    async saveActe() {
      // Optimistic Addition
      const tempId = 'temp-' + Date.now();
      const newActe = { 
        ...this.acte, 
        id: tempId, 
        isTemp: true 
      };
      
      this.actes.push(newActe);
      const originalForm = { ...this.acte };
      this.resetForm();

      try {
        const payload = {
          ...originalForm,
          services_id: this.services_id
        };
        const res = await Axios.post("/administration/actes", payload);
        
        // Replace temp item with real data from server
        const index = this.actes.findIndex(a => a.id === tempId);
        if (index !== -1) {
          this.$set(this.actes, index, res.data.data);
        }
        
        // Invalidate frontend cache
        cacheService.invalidate("/administration/services/actes/" + this.services_id);
        
        if (this.$toast) this.$toast.success("Acte ajouté !");
      } catch (error) {
        // Rollback on error
        this.actes = this.actes.filter(a => a.id !== tempId);
        this.acte = originalForm;
        this.showform = true;
        console.error("Erreur ajout acte:", error);
        if (this.$toast) this.$toast.error("Erreur lors de l'enregistrement. L'acte a été retiré.");
      }
    },
    async deleteActes(item) {
      const id = item.id;
      const uuid = item.uuid;
      
      const result = await this.$swal.fire({
        title: 'Supprimer cet acte ?',
        text: "Cette action est irréversible !",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Oui, supprimer',
        cancelButtonText: 'Annuler'
      });

      if (result.value) {
        // Optimistic UI update: remove immediately
        const originalList = [...this.actes];
        this.actes = this.actes.filter(a => (id ? a.id !== id : a.uuid !== uuid));
        
        try {
          await Axios.post("/administration/actes/delete", { id: id, uuid: uuid });
          
          // Invalidate frontend cache
          cacheService.invalidate("/administration/services/actes/" + this.services_id);
          
          if (this.$toast) this.$toast.success("Acte supprimé");
          // No need to fetch again, the local list is already correct
        } catch (error) {
          // Rollback on error
          this.actes = originalList;
          console.error("Erreur suppression acte:", error);
          if (this.$toast) this.$toast.error("Erreur lors de la suppression. L'acte a été rétabli.");
        }
      }
    },
    resetForm() {
      this.acte = { code: "", designation: "", price: "", type_medical_acts_id: "" };
      this.showform = false;
    },
    formatPrice(value) {
      return new Intl.NumberFormat('fr-FR').format(value) + ' CFA';
    }
  }
};
</script>

<style scoped>
.acts-management-page {
  background-color: #f8fafc;
  min-height: 100vh;
}

.header-gradient {
  background: linear-gradient(135deg, #011c61 0%, #0ea5e9 100%);
  border: none;
  font-weight: 600;
}

.main-card {
  border-radius: 1rem;
}

.border-left-blue {
  border-left: 4px solid #011c61;
}

.form-container {
  box-shadow: 0 4px 15px rgba(1, 28, 97, 0.05);
}

.custom-table thead th {
  background-color: #f1f5f9;
  border: none;
  text-transform: uppercase;
  font-size: 0.7rem;
  font-weight: 700;
  color: #64748b;
  padding: 1.25rem 1rem;
}

.custom-table tbody td {
  padding: 1rem;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.badge-primary {
  background-color: #e0e7ff !important;
  color: #4338ca !important;
  border: 1px solid #c7d2fe !important;
}

.rounded-pill { border-radius: 50px !important; }
.rounded-pill-left { border-radius: 50px 0 0 50px !important; }
.rounded-pill-right { border-radius: 0 50px 50px 0 !important; }

.slide-fade-enter-active { transition: all .3s ease; }
.slide-fade-leave-active { transition: all .3s cubic-bezier(1.0, 0.5, 0.8, 1.0); }
.slide-fade-enter, .slide-fade-leave-to { transform: translateY(-10px); opacity: 0; }

.action-btn-hover {
  transition: all 0.2s ease;
}

.action-btn-hover:hover {
  background-color: #ffeded !important;
  transform: scale(1.1);
}

.custom-pagination ::v-deep .page-item.active .page-link {
  background-color: #011c61 !important;
  border-color: #011c61 !important;
}

.custom-pagination ::v-deep .page-link {
  color: #011c61;
  border-radius: 4px;
  margin: 0 2px;
}
</style>
