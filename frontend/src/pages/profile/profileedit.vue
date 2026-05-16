<template>
  <div class="edit-profile-container py-4 animate-fade-in">
    <!-- Header Section -->
    <div class="page-header mb-4">
      <h2 class="font-weight-bold text-main mb-1">Modifier mes informations</h2>
      <p class="text-muted small">Mettez à jour vos informations personnelles et celles de votre établissement</p>
    </div>

    <form @submit.prevent="update" class="row g-4">
      <!-- Left Column: Guidelines or Status -->
      <div class="col-lg-4 d-none d-lg-block">
        <div class="card border-0 shadow-sm sticky-top" style="top: 2rem; border-radius: 20px;">
          <div class="card-body p-4 text-center">
            <div class="illustration mb-4">
                <i class="mdi mdi-account-cog-outline text-main display-3"></i>
            </div>
            <h5 class="font-weight-bold">Besoin d'aide ?</h5>
            <p class="small text-muted">Toutes les informations marquées d'un <span class="text-danger">*</span> sont obligatoires pour le bon fonctionnement de votre compte.</p>
            <div class="mt-4 pt-3 border-top">
                <button type="button" @click="cancel" class="btn btn-outline-secondary btn-block rounded-pill">
                    Annuler les modifications
                </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Form Modules -->
      <div class="col-lg-8 mb-5">
        <!-- Module 1: Personal Info -->
        <div class="card border-0 shadow-sm mb-4" style="border-radius: 20px;">
          <div class="card-header bg-white border-bottom-0 pt-4 px-4">
            <h5 class="font-weight-bold mb-0 text-main d-flex align-items-center">
                <span class="step-badge mr-2">1</span> Informations Personnelles
            </h5>
          </div>
          <div class="card-body p-4">
            <div class="row">
                <div class="col-md-6 mb-3">
                    <label class="form-label font-weight-600">Nom <span class="text-danger">*</span></label>
                    <input type="text" v-model="user.name" class="form-control akasi-input" placeholder="Votre nom" @input="clearError('name')">
                    <small class="text-danger" v-if="nameError">{{ nameError }}</small>
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label font-weight-600">Prénom(s) <span class="text-danger">*</span></label>
                    <input type="text" v-model="user.prenom" class="form-control akasi-input" placeholder="Votre prénom" @input="clearError('prenom')">
                    <small class="text-danger" v-if="prenomError">{{ prenomError }}</small>
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label font-weight-600">Email Professionnel <span class="text-danger">*</span></label>
                    <input type="email" v-model="user.email" class="form-control akasi-input" placeholder="exemple@mail.com" @input="clearError('email')">
                    <small class="text-danger" v-if="emailError">{{ emailError }}</small>
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label font-weight-600">Téléphone</label>
                    <input type="text" v-model="user.telephone" class="form-control akasi-input" placeholder="00 00 00 00">
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label font-weight-600">Sexe <span class="text-danger">*</span></label>
                    <select v-model="user.sexe" class="form-control akasi-input" @input="clearError('sexe')">
                        <option value="">Sélectionnez</option>
                        <option value="Masculin">Masculin</option>
                        <option value="Féminin">Féminin</option>
                    </select>
                    <small class="text-danger" v-if="sexeError">{{ sexeError }}</small>
                </div>
                <div class="col-md-12 mb-3">
                    <label class="form-label font-weight-600">Adresse Résidentielle</label>
                    <textarea v-model="user.adresse" class="form-control akasi-input h-auto" rows="2" placeholder="Cotonou..."></textarea>
                </div>
            </div>
          </div>
        </div>

        <!-- Module 2: Establishment Info -->
        <div class="card border-0 shadow-sm" style="border-radius: 20px;">
          <div class="card-header bg-white border-bottom-0 pt-4 px-4">
            <h5 class="font-weight-bold mb-0 text-main d-flex align-items-center">
                <span class="step-badge mr-2">2</span> Informations de l'Établissement
            </h5>
          </div>
          <div class="card-body p-4">
            <div class="row">
                <div class="col-md-12 mb-3">
                    <label class="form-label font-weight-600">Nom de l'organisation</label>
                    <input type="text" v-model="hospital.name" class="form-control akasi-input" placeholder="Nom du centre de santé">
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label font-weight-600">Téléphone Établissement</label>
                    <input type="text" v-model="hospital.phone" class="form-control akasi-input" placeholder="+229...">
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label font-weight-600">Ville</label>
                    <input type="text" v-model="hospital.city" class="form-control akasi-input" placeholder="Ville">
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label font-weight-600">Pays</label>
                    <input type="text" v-model="hospital.country" class="form-control akasi-input" placeholder="Pays">
                </div>
                <div class="col-md-12 mb-3">
                    <label class="form-label font-weight-600">Adresse Physique</label>
                    <input type="text" v-model="hospital.address" class="form-control akasi-input" placeholder="Adresse complète">
                </div>
            </div>
          </div>
        </div>

        <!-- Sticky Bottom Actions for Mobile -->
        <div class="mt-4 d-flex justify-content-end gap-3 pb-5">
            <button type="button" @click="cancel" class="btn btn-light rounded-pill px-4 mr-2 d-lg-none">Annuler</button>
            <button type="submit" class="btn btn-main-action shadow px-5 py-2" :disabled="saving">
                <span v-if="!saving"><i class="mdi mdi-content-save mr-1"></i> Enregistrer les modifications</span>
                <span v-else><i class="mdi mdi-loading mdi-spin mr-1"></i> Sauvegarde...</span>
            </button>
        </div>
      </div>
    </form>
  </div>
</template>

<script>
import { LoginService } from "@/_services";
import { getWizardState, saveWizardHospitalInfo } from "@/_services/tenant_onboarding.service.js";
import { POSITION } from "vue-toastification";

export default {
  name: "update-profile",
  props: ["uuid"],
  data() {
    return {
      user: {
        name: "",
        sexe: "",
        adresse: "",
        email: "",
        telephone: "",
        prenom: "",
      },
      hospital: {
        name: "",
        address: "",
        city: "",
        country: "",
        phone: "",
        email: "",
      },
      saving: false,
      nameError: "",
      prenomError: "",
      emailError: "",
      sexeError: "",
    };
  },
  mounted() {
    this.loadData();
  },
  methods: {
    loadData() {
      // User info
      LoginService.getUser(this.uuid)
        .then((res) => {
          const payload = res.data?.data ?? res.data;
          if (payload) {
            this.user = { ...this.user, ...payload, uuid: this.uuid };
          }
        })
        .catch((err) => console.error(err));

      // Hospital info
      getWizardState()
        .then((res) => {
          const data = res.data?.data ?? res.data;
          const h = data?.hospital;
          if (h) {
            this.hospital = {
              name: h.name ?? "",
              address: h.address ?? "",
              city: h.city ?? "",
              country: h.country ?? "",
              phone: h.phone ?? "",
              email: h.email ?? "",
            };
          }
        })
        .catch((err) => console.warn(err));
    },

    cancel() {
      this.$router.push("/profile/list");
    },

    update() {
      if (!this.validateForm() || this.saving) return;
      this.saving = true;

      const saveUser = () => LoginService.updateUser(this.user);
      const saveHospital = () => saveWizardHospitalInfo(this.hospital);

      Promise.all([saveUser(), saveHospital()])
        .then(() => {
          this.$toast.success("Informations mises à jour avec succès !", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
            bodyStyle: { borderRadius: "12px", fontWeight: "600" },
          });
          this.$router.push("/profile/list");
        })
        .catch((error) => {
          this.$toast.error(error?.response?.data?.message || "Erreur lors de l'enregistrement.", {
            position: POSITION.TOP_RIGHT,
            timeout: 4000,
          });
        })
        .finally(() => {
          this.saving = false;
        });
    },

    validateForm() {
      let isValid = true;
      if (!this.user.name.trim().replace(/[0-9]/g, "")) {
        this.nameError = "Le nom est obligatoire.";
        isValid = false;
      }
      if (!this.user.prenom.trim().replace(/[0-9]/g, "")) {
        this.prenomError = "Le prénom est obligatoire.";
        isValid = false;
      }
      if (!this.user.email) {
        this.emailError = "L'email est obligatoire.";
        isValid = false;
      }
      if (!this.user.sexe) {
        this.sexeError = "Le sexe est obligatoire.";
        isValid = false;
      }
      return isValid;
    },

    clearError(field) {
      this[field + "Error"] = "";
    },
  },
};
</script>

<style scoped>
.edit-profile-container {
  background-color: #f7f9fc;
  min-height: 100vh;
  margin: -25px -20px;
  padding: 2.5rem !important;
}

.text-main { color: #011c61; }

.step-badge {
    background-color: #011c61;
    color: white;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    font-weight: 700;
}

.akasi-input {
  border: 1px solid #e3e8f6;
  border-radius: 12px;
  background-color: white;
  padding: 12px 15px;
  font-weight: 500;
  transition: all 0.3s;
}

.akasi-input:focus {
  border-color: #011c61;
  box-shadow: 0 0 0 4px rgba(1, 28, 97, 0.05);
  background-color: white;
  outline: none;
}

.form-label {
    font-size: 0.85rem;
    color: #4b5563;
    margin-bottom: 0.5rem;
}

.font-weight-600 { font-weight: 600; }

.btn-main-action {
  background-color: #011c61;
  color: #fff;
  border-radius: 12px;
  font-weight: 600;
  transition: all 0.3s;
}
.btn-main-action:hover {
  background-color: #022a8a;
  transform: translateY(-2px);
  color: #fff;
}

.animate-fade-in {
  animation: fadeIn 0.5s ease both;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.sticky-top {
    z-index: 10;
}
</style>
