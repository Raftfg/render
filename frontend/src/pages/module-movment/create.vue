<template>
  <section class="container-scroller movments-create-page">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">

        <div class="card movments-form-card-shell">
          <div class="card-body movments-form-card-body">

            <!-- Résumé après création -->
            <div v-if="showResumediv" class="p-4">
              <div class="bg-light text-success p-3">
                <b>Venue ajoutée avec succès !</b>
                <br /><br />
                <table>
                  <tr>
                    <td width="40%">Arrivée ce</td>
                    <td> : <b>{{ movement.human_arrival_date }}</b></td>
                  </tr>
                  <tr>
                    <td>Objet de la venue&nbsp;</td>
                    <td> : <b>{{ movement.incoming_reason }}</b></td>
                  </tr>
                </table>
              </div>
              <br />
              <div class="mx-auto text-center">
                <router-link to="/movments/list">
                  <button type="button" class="btn btn-outline-primary btn-sm mr-2">
                    Aller à la liste des venues
                  </button>
                </router-link>
              </div>
            </div>

            <div v-if="showCreateform">

              <!-- En-tête harmonisée avec le module patient -->
              <h3
                v-once
                class="movments-form-title card-title text-white rounded p-3 p-sm-3 mb-3 mb-sm-4"
              >
                <div class="movments-form-title-main">
                  <span class="movments-form-title-icon" aria-hidden="true">
                    <i class="mdi mdi-hospital-plus"></i>
                  </span>
                  <div class="movments-form-title-text">
                    <span class="movments-form-title-label">
                      Nouvelle venue
                    </span>
                    <span class="movments-form-title-subtitle">
                      Enregistrez calmement une nouvelle admission patient.
                    </span>
                  </div>
                </div>
              </h3>

              <form @submit.prevent="storeMovment" class="movments-form">

             <div class="row">
               <div class="form-group form-group-sm col-md-10">
                 <label>Patient *</label>
                 <div class="patient-search-wrap" v-click-outside="closeSuggestions">
                   <input
                     type="text"
                     class="form-control mb-1"
                     id="patientSearchInput"
                     v-model="patientSearch"
                     @input="onPatientSearch"
                     @focus="onPatientSearch"
                     placeholder="Rechercher un patient par nom ou prénom..."
                     autocomplete="off"
                   />
                   <div v-if="searchErrorMessage" class="error-message text-danger"> {{ searchErrorMessage }} </div>
                   <!-- Patient sélectionné -->
                   <div v-if="selectedPatientLabel" class="patient-selected-badge mb-1">
                     <i class="mdi mdi-account-check text-success"></i>
                     <span>{{ selectedPatientLabel }}</span>
                     <button type="button" class="btn-clear-patient" @click="clearPatient" title="Changer de patient">&times;</button>
                   </div>
                   <!-- Suggestions -->
                   <ul v-if="showSuggestions && filteredPatients.length > 0" class="patient-suggestions">
                     <li
                       v-for="patient in filteredPatients"
                       :key="patient.id"
                       @mousedown.prevent="selectPatient(patient)"
                       class="patient-suggestion-item"
                     >
                       <i class="mdi mdi-account text-muted"></i>
                       {{ patient.lastname }} {{ patient.firstname }}
                     </li>
                   </ul>
                   <div v-if="showSuggestions && patientSearch.length >= 2 && filteredPatients.length === 0" class="patient-no-result">
                     Aucun patient trouvé
                   </div>
                 </div>
                 <p v-if="formErrors.patient_id" class="error-message text-danger">{{ formErrors.patient_id[0] }}</p>
               </div>

               <div class="form-group controls col-md-2 text-right pt-1">
                 <br>
                 <router-link to="/patients/create">
                   <button
                     type="button"
                     class="btn btn-primary px-4"
                     title="Créer un nouveau patient"
                   >
                     <i class="fa fa-plus-square" aria-hidden="true"></i>
                   </button>
                 </router-link>
               </div>
             </div>

        <div class="row">
          <div class="form-group form-group-sm controls col-md-6">
            <label>Département *</label>
            <select required class="form-control form-control-sm mb-3" id="selectedDepartment" v-model="selectedDepartment"  @change="fetchServicesByDepartement">
              <option disabled value="">Sélectionnez un département</option>
              <option v-for="department in departments" :value="department.id" :key="department.id"
              > {{ department.name }}
            </option>
          </select>

          <div v-if="formErrors.selectedDepartment" class="error-message text-danger" >  {{ formErrors.selectedDepartment }} </div>
        </div>

        <div class="form-group controls col-md-6">
          <label>Services *</label>
          <select required class="form-control form-control-sm mb-3" id="" v-model="selectedService" @input="clearError('selectedService')" @change="fetchMedicalsActsByService" >

            <option disabled value="">Sélectionnez un service</option>
            <option v-for="service in services" :value="service.id" :key="service.id"
            > {{ service.name }}
          </option>
        </select>

        <div v-if="formErrors.selectedService" class="error-message text-danger" >  {{ formErrors.selectedService }} </div>
      </div>

      <div class="form-group controls col-md-6">
        <label>Actes Medicaux / Prestations</label>

        <select class="form-control mb-3" id="" v-model="selectedAct" @input="clearError('selectedAct')">
          <option :value="null">Aucun acte (optionnel)</option>
          <option v-for="act in acts" :value="act.id" :key="act.id"
          > {{ act.designation }}
        </option>
      </select>
      <p v-if="formErrors.medical_acts_id" class="error-message text-danger" >  {{ formErrors.medical_acts_id[0] }} </p>
    </div>

    <div class="form-group controls col-md-6">
     <label for="datefin">Objet de la venue</label>
      <input class="form-control" id="reason" v-model="reason" @input="validateReason" maxlength="100" />
     <div v-if="errorMessage" class="error-message text-danger"> {{ errorMessage }} </div>
   </div>

 </div>

 <hr>

 <div class="mx-auto text-center movments-form-actions">
  <router-link to="/movments/list">
    <button type="button" class="btn btn-outline-primary mr-2">
    Annuler
  </button> </router-link>
  <button type="submit" class="btn btn-primary mr-2">

    <div v-if="btnSpinner" class="spinner-grow spinner-grow-sm" role="status">
      <span class="sr-only">Loading...</span>
    </div>

  Ajouter</button>
</div>



</form>
            </div>
          </div>

        </div>
      </div>
    </div>
  </section>
</template>
<script>
import $ from "jquery";
import { useToast, POSITION } from "vue-toastification";
import Axios from "@/_services/caller.services";
import cacheService from "@/_services/cache.service";
import '../../../node_modules/select2/dist/js/select2';

export default {
  data() {
    return {
      selectedPatient: "",
      selectedPatientLabel: "",
      patientSearch: "",
      showSuggestions: false,
      selectedDepartment: "",
      selectedService: "",
      selectedAct: null,
      patients: [],
      departments: [],
      services: [],
      acts: [],
      patient: {},
      movement: {},
      patient_id: "",
      reason: "",
      errorMessage: "",
      searchErrorMessage: "",
      showCreateform : true,
      showResumediv : false,
      formErrors: {},
      btnSpinner:false
    };
  },
  mounted() {
    this.fetchPatients();
    this.fetchDepartments();
  },

  computed: {
    filteredPatients() {
      if (!this.patientSearch || this.patientSearch.length < 2) return [];
      if (!this.patients || !Array.isArray(this.patients)) return [];
      const q = this.patientSearch.toLowerCase();
      return this.patients.filter(p =>
        (p.lastname && p.lastname.toLowerCase().includes(q)) ||
        (p.firstname && p.firstname.toLowerCase().includes(q))
      ).slice(0, 10);
    }
  },

  directives: {
    'click-outside': {
      bind(el, binding) {
        el._clickOutsideHandler = (event) => {
          if (!el.contains(event.target)) binding.value();
        };
        document.addEventListener('click', el._clickOutsideHandler);
      },
      unbind(el) {
        document.removeEventListener('click', el._clickOutsideHandler);
      }
    }
  },

  methods: {
    validateReason() {
      if (this.reason) {
        // Limiter à 100 caractères
        if (this.reason.length > 100) {
          this.reason = this.reason.substring(0, 100);
        }
        this.reason = this.reason.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.reason = this.reason.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.reason.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.reason)) {
          this.errorMessage = "L'objet de la venue doit contenir au moins une lettre.";
        } else {
          this.errorMessage = "";
        }
      } else {
        this.errorMessage = "";
      }
      this.clearError('reason');
    },

    onPatientSearch() {
      if (this.patientSearch) {
        this.patientSearch = this.patientSearch.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.patientSearch = this.patientSearch.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.patientSearch.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patientSearch)) {
          this.searchErrorMessage = "La recherche doit contenir au moins une lettre.";
        } else {
          this.searchErrorMessage = "";
        }
      } else {
        this.searchErrorMessage = "";
      }
      this.showSuggestions = true;
      this.selectedPatient = "";
      this.selectedPatientLabel = "";
    },

    selectPatient(patient) {
      this.selectedPatient = patient.id;
      this.selectedPatientLabel = patient.lastname + ' ' + patient.firstname;
      this.patientSearch = '';
      this.showSuggestions = false;
    },

    clearPatient() {
      this.selectedPatient = "";
      this.selectedPatientLabel = "";
      this.patientSearch = "";
      this.showSuggestions = false;
    },

    closeSuggestions() {
      this.showSuggestions = false;
    },

    storeMovment() {
      // Re-valider avant soumission
      this.validateReason();
      if (this.errorMessage) {
        this.$toast.error(this.errorMessage);
        return;
      }

      if (!this.reason || this.reason.trim() === "") {
        this.$toast.error("L'objet de la venue est obligatoire.");
        return;
      }

      this.btnSpinner = true;

      const payload = {
        patient_id: this.selectedPatient,
        service_id: this.selectedService,
        reason: this.reason,
      };

      if (this.selectedAct) {
        payload.medical_acts_id = this.selectedAct;
      }

      Axios.post("/movments", payload,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }

      )
      .then(
        (res) => {

         if(res.data.code == 302){

          this.$toast.info("Ce patient a déjà une venue en cours !", {
            position: POSITION.TOP_RIGHT,
            timeout: 6000,
            bodyStyle: {
              borderRadius: "10px",
              backgroundColor: "#f0f0f0",
              color: "#333",
              fontWeight: "bold",
            },
          });
          this.movement = res.data.data;
          this.btnSpinner = false;
        }else{

          this.movement = res.data.data;

          this.$toast.success("Mouvement ajouté avec succès !", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
            bodyStyle: {
              borderRadius: "10px",
              backgroundColor: "#f0f0f0",
              color: "#333",
              fontWeight: "bold",
            },
          });

          this.btnSpinner = false;
          this.$router.push("/movments/list");
        }


      })
      .catch((error) => {
        console.error(error);
        this.formErrors = error.response.data.errors;
        console.log(this.formErrors);
        this.showCreateform = true ;
        this.showResumediv = false;
        this.btnSpinner = false;
      });
      //this.$router.push("/movments/list");
    },

    fetchPatients() {
      const url = "/movments/patients";
      Axios.get(url, { params: { refresh: true } })
      .then(
        (res) => {
          this.patients = res.data.data;
        })
      .catch((error) => {
        console.error(error);
      });
    },


    fetchDepartments() {
      const url = "/administration/departments";
      Axios.get(url, { params: { refresh: true } })
      .then(
        (res) => {
          this.departments = res.data.data;
        })
      .catch((error) => {
        console.error(error);
      });
    },

    fetchServicesByDepartement(id) {
      if (!this.selectedDepartment) return;
      
      const url = "/administration/departments/get/" + this.selectedDepartment;
      Axios.get(url, { params: { refresh: true } })
      .then(
        (res) => {
          this.services = res.data.data;
        })
      .catch((error) => {
        console.error(error);
      });
    },


    fetchMedicalsActsByService() {
      if (!this.selectedService) return;

      const url = "/administration/services/actes/" + this.selectedService;
      Axios.get(url, { params: { refresh: true } })
      .then(
        (res) => {
          this.acts = res.data.data;
        })
      .catch((error) => {
        console.error(error);
      });
    },

    treatement(id) {
      this.$router.push("/movments/treatement/" + id);
    },


    clearError(field) {
      this.formErrors[field] = "";
    },

  }
};


</script>

<style scoped>
.movments-create-page {
  background: radial-gradient(circle at top left, #f0f9ff 0, #e0f2fe 25%, #f9fafb 60%, #f1f5f9 100%);
  min-height: 100vh;
  padding-top: 0.5rem;
}

.movments-form-card-shell {
  border: none;
  border-radius: 0.75rem;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.movments-form-card-body {
  padding-top: 1rem;
  padding-bottom: 1.5rem;
}

.movments-form-title {
  background: linear-gradient(90deg, #011c61, #0ea5e9);
  border: none;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.75rem;
}

.movments-form-title-main {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.movments-form-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.15);
  font-size: 1.4rem;
}

.movments-form-title-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.movments-form-title-label {
  font-weight: 600;
  letter-spacing: 0.02em;
}

.movments-form-title-subtitle {
  font-size: 0.8rem;
  opacity: 0.9;
}

.movments-form {
  margin-top: 0.5rem;
}

.movments-form-actions .btn {
  min-width: 140px;
  border-radius: 999px;
}

.movments-form-actions .btn-primary {
  background-color: #011c61;
  border-color: #011c61;
}

.movments-form-actions .btn-primary:hover {
  background-color: #0ea5e9;
  border-color: #0ea5e9;
}

.error-message {
  font-size: 0.8rem;
  color: #dc2626;
  font-weight: 600;
  margin-top: 0.25rem;
}

.select2-container .select2-selection--single{
   height: 43px !important;
   padding-top:5px;
}

select {
  cursor: pointer;
  height: 43px !important;
}

/* Styles pour l'autocomplete Patient */
.patient-search-wrap {
  position: relative;
}
.patient-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #ced4da;
  border-radius: 0.25rem;
  max-height: 200px;
  overflow-y: auto;
  z-index: 1000;
  list-style: none;
  padding: 0;
  margin: 0;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}
.patient-suggestion-item {
  padding: 0.5rem 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.patient-suggestion-item:hover {
  background-color: #f8f9fa;
}
.patient-selected-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  background-color: #e0f2fe;
  color: #0369a1;
  border-radius: 999px;
  font-weight: 500;
  font-size: 0.9rem;
}
.btn-clear-patient {
  background: none;
  border: none;
  color: #0369a1;
  font-size: 1.2rem;
  line-height: 1;
  cursor: pointer;
  padding: 0 0.2rem;
}
.btn-clear-patient:hover {
  color: #0284c7;
}
.patient-no-result {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  padding: 0.5rem 1rem;
  border: 1px solid #ced4da;
  border-radius: 0.25rem;
  color: #6c757d;
  z-index: 1000;
}
</style>
