<template>
  <div class="row justify-content-center">
    <div class="col-lg-6 col-md-8 grid-margin">
      <!-- En-tête avec info patient -->
      <div v-if="movment" class="patient-banner mb-3 animate__animated animate__fadeIn">
        <div class="d-flex align-items-center p-3 text-white rounded shadow-sm" style="background: linear-gradient(135deg, #011c61 0%, #003399 100%);">
          <div class="patient-icon mr-3">
            <i class="mdi mdi-account-circle mdi-36px"></i>
          </div>
          <div class="patient-info flex-grow-1">
            <h5 class="mb-0 font-weight-bold">{{ movment.lastname }} {{ movment.firstname }}</h5>
            <div class="d-flex align-items-center small opacity-75">
              <span class="mr-3"><i class="mdi mdi-fingerprint mr-1"></i> IPP: {{ movment.ipp || 'N/A' }}</span>
              <span><i class="mdi mdi-hospital-building mr-1"></i> Actuel: {{ currentServiceName }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card shadow-lg border-0" style="border-radius: 15px;">
        <div class="card-body p-4">
          <div class="d-flex align-items-center justify-content-between mb-4">
            <div class="d-flex align-items-center">
              <div class="icon-box bg-warning-light mr-3">
                <i class="mdi mdi-directions-fork text-warning"></i>
              </div>
              <h4 class="mb-0 font-weight-bold text-dark">Orientation du patient</h4>
            </div>
            <button @click="$router.go(-1)" class="btn btn-light btn-sm rounded-circle shadow-sm" title="Retour">
              <i class="mdi mdi-arrow-left"></i>
            </button>
          </div>

          <div class="info-alert mb-4 p-3 rounded" style="background-color: #fff9eb; border-left: 4px solid #ffc107;">
            <p class="small text-warning-dark mb-0">
              <i class="mdi mdi-information-outline mr-1"></i>
              L'orientation permet de diriger le patient vers un autre service pour la suite de ses soins tout en maintenant son séjour actif.
            </p>
          </div>

          <form @submit.prevent="switchService">
            <div class="form-group text-left mb-4">
              <label class="small text-muted font-weight-bold mb-2 ml-2">SÉLECTIONNEZ LE SERVICE DE DESTINATION :</label>
              <div class="input-group">
                <div class="input-group-prepend">
                  <span class="input-group-text bg-white border-right-0 rounded-left-pill px-3">
                    <i class="mdi mdi-magnify text-muted"></i>
                  </span>
                </div>
                <select required class="form-control form-control-lg border-left-0 rounded-right-pill custom-select-premium" v-model="selectedService">
                  <option disabled value="">-- Choisir un service --</option>
                  <option v-for="service in services" :value="service.id" :key="service.id">
                    {{ service.name }}
                  </option>
                </select>
              </div>
            </div>

            <div class="d-flex flex-column gap-2 mt-5">
              <button 
                type="submit" 
                class="btn btn-warning btn-lg rounded-pill text-white font-weight-bold shadow transition-all py-3"
                :disabled="!selectedService || isSubmitting"
              >
                <i v-if="isSubmitting" class="mdi mdi-loading mdi-spin mr-2"></i>
                <i v-else class="mdi mdi-check-circle-outline mr-2"></i>
                VALIDER L'ORIENTATION
              </button>
              
              <button 
                type="button" 
                @click="$router.go(-1)" 
                class="btn btn-link text-muted mt-2 font-weight-bold"
              >
                Annuler et revenir
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { movmentService } from "@/_services/movment_services.js";
import { POSITION } from "vue-toastification";
import Axios from "@/_services/caller.services";

export default {
  name: "Switcher",
  props: ["movment_id", "services_id"],
  data() {
    return {
      selectedService: "",
      selectedDepartment: 1,
      services: [],
      movment: null,
      isSubmitting: false
    };
  },
  computed: {
    currentServiceName() {
      if (!this.movment || !this.movment.service) return "N/A";
      return this.movment.service.name;
    }
  },
  mounted() {
    this.fetchServicesByDepartement();
    this.fetchMovmentInfo();
  },
  methods: {
    async fetchMovmentInfo() {
      try {
        const res = await movmentService.getMovment(this.movment_id);
        if (res.data && res.data.data) {
          this.movment = res.data.data;
        }
      } catch (error) {
        console.error("Erreur chargement mouvement:", error);
      }
    },
    async switchService() {
      if (this.isSubmitting) return;
      this.isSubmitting = true;
      
      try {
        await Axios.post("/switch-services", {
          movments_id: this.movment_id,
          selectedService_id: this.selectedService,
        });

        this.$toast.success("Patient orienté avec succès !", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
        });

        // Retourner à la liste après un court délai
        setTimeout(() => {
          this.$router.go(-1);
        }, 1000);

      } catch (error) {
        console.error(error);
        this.$toast.error("Erreur lors de l'orientation");
      } finally {
        this.isSubmitting = false;
      }
    },
    async fetchServicesByDepartement() {
      try {
        const res = await Axios.get("/administration/departments/get/" + this.selectedDepartment);
        this.services = res.data.data;
      } catch (error) {
        console.error(error);
      }
    }
  }
};
</script>

<style scoped>
.bg-warning-light {
  background-color: #fff9eb;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
}
.text-warning-dark {
  color: #856404;
}
.opacity-75 {
  opacity: 0.8;
}
.icon-box i {
  font-size: 24px;
}
.custom-select-premium {
  height: 50px !important;
  font-size: 1rem;
  font-weight: 500;
  border: 2px solid #edf2f7;
  transition: all 0.2s;
}
.custom-select-premium:focus {
  border-color: #ffc107;
  box-shadow: 0 0 0 4px rgba(255, 193, 7, 0.1);
  background-color: #fff;
}
.transition-all {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.btn-warning {
  background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
  border: none;
  letter-spacing: 1px;
}
.btn-warning:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(255, 152, 0, 0.3) !important;
}
.patient-banner {
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(1, 28, 97, 0.15);
}
.gap-2 {
  gap: 0.75rem;
}
.card {
  transition: transform 0.3s ease;
}
</style>
