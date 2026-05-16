<template>
  <section class="config-list-page">
    <div class="row">
      <div class="col-12 grid-margin">
        <!-- En-tête de page -->
        <h3 v-once class="config-list-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="config-list-title-main">
            <span class="config-list-title-icon" aria-hidden="true">
              <i class="mdi mdi-office-building text-white"></i>
            </span>
            <div class="config-list-title-text">
              <span class="config-list-title-label">Paramètres de l'Établissement</span>
              <span class="config-list-title-subtitle">Configurez les informations d’identité de votre structure de soins.</span>
            </div>
          </div>
        </h3>

        <div class="row">
          <!-- Card d'affichage des informations (Profil) -->
          <div class="col-lg-4">
            <div class="card config-card-shell h-100">
              <div class="card-body text-center p-5 d-flex flex-column justify-content-center">
                <div class="hospital-logo-container mb-4 mx-auto shadow-sm">
                    <i class="mdi mdi-hospital-building color-blue-dark" style="font-size: 3.5rem;"></i>
                </div>
                <h4 class="font-weight-600 color-blue-dark mb-1">{{ hospital.name || "Nom de l'établissement" }}</h4>
                <p class="text-muted mb-4">{{ hospital.city }}, {{ hospital.country }}</p>
                
                <div class="badge badge-outline-blue rounded-pill mb-4 py-2 px-3 align-self-center">
                    <i class="mdi mdi-check-decagram mr-1"></i> Établissement Certifié
                </div>
    
                <div class="mt-auto pt-4 border-top">
                    <p class="small text-muted mb-1 uppercase font-weight-600 letter-spacing-05">ID Établissement</p>
                    <code class="color-blue-dark font-weight-bold bg-light px-3 py-1 rounded">TENANT-{{ hospital.uuid ? hospital.uuid.substring(0, 8).toUpperCase() : '...' }}</code>
                </div>
              </div>
            </div>
          </div>
    
          <!-- Card Formulaire / Détails -->
          <div class="col-lg-8">
            <div class="card config-card-shell h-100">
              <div class="config-modal-header py-3 px-4 d-flex justify-content-between align-items-center">
                <h5 class="config-modal-title">Informations Générales</h5>
                <button v-if="!isEditing" @click="isEditing = true" class="btn btn-light btn-sm px-4 rounded-pill font-weight-600">
                  <i class="mdi mdi-pencil mr-1"></i> Modifier
                </button>
                <div v-else class="btn-group">
                    <button @click="cancelEdit" class="btn btn-outline-light btn-sm px-4 mr-2 rounded-pill">Annuler</button>
                    <button @click="saveInfo" class="btn btn-warning btn-sm px-4 rounded-pill font-weight-600" :disabled="saving">
                        <span v-if="!saving"><i class="mdi mdi-check mr-1"></i> Enregistrer</span>
                        <span v-else><i class="mdi mdi-loading mdi-spin mr-1"></i>...</span>
                    </button>
                </div>
              </div>
              <div class="card-body p-4">
                <div class="row g-4 mt-2">
                  <div class="col-md-6 mb-4">
                    <label class="config-form-label">NOM DE L'ORGANISATION</label>
                    <div v-if="!isEditing" class="info-content">{{ hospital.name || '—' }}</div>
                    <input v-else v-model="editForm.name" type="text" class="form-control config-input" placeholder="Ex: Clinique Saint-Jean">
                  </div>
    
                  <div class="col-md-6 mb-4">
                    <label class="config-form-label">TÉLÉPHONE</label>
                    <div v-if="!isEditing" class="info-content">{{ hospital.phone || '—' }}</div>
                    <input v-else v-model="editForm.phone" type="text" class="form-control config-input" placeholder="+229 01 00 00 00 00">
                  </div>
    
                  <div class="col-md-6 mb-4">
                    <label class="config-form-label">EMAIL ADMINISTRATEUR</label>
                    <div v-if="!isEditing" class="info-content">{{ hospital.email || '—' }}</div>
                    <input v-else v-model="editForm.email" type="email" class="form-control config-input" placeholder="admin@clinique.com">
                  </div>
    
                  <div class="col-md-6 mb-4">
                    <label class="config-form-label">PAYS</label>
                    <div v-if="!isEditing" class="info-content">{{ hospital.country || '—' }}</div>
                    <input v-else v-model="editForm.country" type="text" class="form-control config-input" placeholder="Ex: Bénin">
                  </div>
    
                  <div class="col-md-6 mb-4">
                    <label class="config-form-label">VILLE</label>
                    <div v-if="!isEditing" class="info-content">{{ hospital.city || '—' }}</div>
                    <input v-else v-model="editForm.city" type="text" class="form-control config-input" placeholder="Ex: Cotonou">
                  </div>
    
                  <div class="col-md-12 mb-4">
                    <label class="config-form-label">ADRESSE COMPLÈTE</label>
                    <div v-if="!isEditing" class="info-content">{{ hospital.address || '—' }}</div>
                    <textarea v-else v-model="editForm.address" class="form-control config-input h-auto" rows="3" placeholder="Adresse physique..."></textarea>
                  </div>
    
                   <div class="col-md-12">
                     <div class="alert alert-info border-0 rounded-lg d-flex align-items-center shadow-sm" style="background-color: #f0f7ff; color: #011c61; border-radius: 12px;">
                        <i class="mdi mdi-information-outline mr-3" style="font-size: 2rem;"></i>
                        <div>
                            <h6 class="font-weight-600 mb-1">Informations de facturation</h6>
                            <p class="small mb-0 opacity-75">Ces informations seront affichées sur vos factures et reçus patients. Assurez-vous de leur exactitude.</p>
                        </div>
                     </div>
                   </div>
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
import { getTenantSettings, updateTenantSettings } from "@/_services/tenant_onboarding.service";
import { POSITION } from "vue-toastification";

export default {
  name: "tenant-config",
  data() {
    return {
      hospital: {
        uuid: "",
        name: "",
        address: "",
        city: "",
        country: "",
        phone: "",
        email: "",
      },
      editForm: {
        name: "",
        address: "",
        city: "",
        country: "",
        phone: "",
        email: "",
      },
      isEditing: false,
      saving: false,
      loading: true,
    };
  },
  mounted() {
    this.fetchHospitalInfo();
  },
  methods: {
    fetchHospitalInfo() {
      this.loading = true;
      getTenantSettings()
        .then((res) => {
          const data = res.data?.data || res.data;
          const h = data?.hospital;
          if (h) {
            this.hospital = {
              uuid: h.uuid || "",
              name: h.name || "",
              address: h.address || "",
              city: h.city || "",
              country: h.country || "",
              phone: h.phone || "",
              email: h.email || "",
            };
            this.syncEditForm();
          }
        })
        .catch(() => {
          this.showToast("Erreur lors du chargement des données", "error");
        })
        .finally(() => {
            this.loading = false;
        });
    },
    syncEditForm() {
      this.editForm = { ...this.hospital };
    },
    cancelEdit() {
      this.isEditing = false;
      this.syncEditForm();
    },
    saveInfo() {
      this.saving = true;
      updateTenantSettings(this.editForm)
        .then(() => {
          this.hospital = { ...this.editForm };
          this.isEditing = false;
          this.showToast("Informations mises à jour avec succès !", "success");
        })
        .catch((error) => {
           const message = error.response?.data?.message || "Erreur lors de la sauvegarde";
           this.showToast(message, "error");
        })
        .finally(() => {
          this.saving = false;
        });
    },
    showToast(message, type = "success") {
      this.$toast[type](message, {
        position: POSITION.TOP_RIGHT,
        timeout: 3000,
        bodyStyle: {
          borderRadius: "12px",
          fontWeight: "600"
        },
      });
    }
  },
};
</script>

<style scoped>
.config-list-page {
  padding: 1rem;
  background: radial-gradient(circle at top left, #f0f9ff 0, #f9fafb 40%, #ffffff 100%);
  min-height: 80vh;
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

.hospital-logo-container {
    width: 120px;
    height: 120px;
    background-color: #f8faff;
    border-radius: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid #e2e8f0;
}

.info-content {
    font-size: 1.1rem;
    font-weight: 600;
    color: #1e293b;
    padding-top: 0.25rem;
    min-height: 1.6em;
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

.config-modal-header {
  padding: 1.25rem 1.5rem;
  background: linear-gradient(135deg, #011c61 0%, #022a8a 100%);
  color: white;
}

.config-modal-title {
  margin: 0;
  font-weight: 600;
  font-size: 1.1rem;
}

.badge-outline-blue {
    color: #011c61;
    border: 1px solid rgba(1, 28, 97, 0.3);
    background: rgba(1, 28, 97, 0.02);
}

.color-blue-dark { color: #011c61; }
.font-weight-600 { font-weight: 600; }
.uppercase { text-transform: uppercase; }
.letter-spacing-05 { letter-spacing: 0.05em; }
</style>
