<template>
  <b-modal
    id="orientation-modal"
    v-model="show"
    hide-footer
    hide-header
    centered
    size="md"
    body-class="p-0"
    content-class="border-0 shadow-lg"
    style="border-radius: 15px;"
  >
    <div class="card shadow-lg border-0" style="border-radius: 15px; overflow: hidden;">
      <!-- En-tête avec info patient -->
      <div v-if="movment" class="patient-banner">
        <div class="d-flex align-items-center p-3 text-white" style="background: linear-gradient(135deg, #011c61 0%, #003399 100%);">
          <div class="patient-icon mr-3">
            <i class="mdi mdi-account-circle mdi-36px"></i>
          </div>
          <div class="patient-info flex-grow-1">
            <h5 class="mb-0 font-weight-bold text-white">{{ movment.lastname }} {{ movment.firstname }}</h5>
            <div class="d-flex align-items-center small opacity-75">
              <span class="mr-3"><i class="mdi mdi-fingerprint mr-1"></i> IPP: {{ movment.ipp || 'N/A' }}</span>
              <span><i class="mdi mdi-hospital-building mr-1"></i> Actuel: {{ currentServiceName }}</span>
            </div>
          </div>
          <button @click="close" class="btn btn-link text-white p-0 ml-2" title="Fermer">
            <i class="mdi mdi-close mdi-24px"></i>
          </button>
        </div>
      </div>

      <div class="card-body p-4">
        <div class="d-flex align-items-center mb-4">
          <div class="icon-box bg-warning-light mr-3">
            <i class="mdi mdi-directions-fork text-warning"></i>
          </div>
          <h4 class="mb-0 font-weight-bold text-dark">Orientation du patient</h4>
        </div>

        <div class="info-alert mb-4 p-3 rounded" style="background-color: #fff9eb; border-left: 4px solid #ffc107;">
          <p class="small text-warning-dark mb-0">
            <i class="mdi mdi-information-outline mr-1"></i>
            L'orientation permet de diriger le patient vers un autre service tout en maintenant son séjour actif.
          </p>
        </div>

        <form @submit.prevent="switchService">
          <div class="form-group text-left mb-4">
            <label class="small text-muted font-weight-bold mb-2 ml-2 text-uppercase">Service de destination :</label>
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

          <div class="d-flex flex-column gap-2 mt-4">
            <button 
              type="submit" 
              class="btn btn-warning btn-lg rounded-pill text-white font-weight-bold shadow-sm transition-all py-3"
              :disabled="!selectedService || isSubmitting"
            >
              <i v-if="isSubmitting" class="mdi mdi-loading mdi-spin mr-2"></i>
              <i v-else class="mdi mdi-check-circle-outline mr-2"></i>
              VALIDER L'ORIENTATION
            </button>
            
            <button 
              type="button" 
              @click="close" 
              class="btn btn-link text-muted mt-2 font-weight-bold"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  </b-modal>
</template>

<script>
import { movmentService } from "@/_services/movment_services.js";
import { POSITION } from "vue-toastification";
import Axios from "@/_services/caller.services";

export default {
  name: "OrientationModal",
  data() {
    return {
      show: false,
      movmentId: null,
      movment: null,
      selectedService: "",
      selectedDepartment: 1,
      services: [],
      isSubmitting: false
    };
  },
  computed: {
    currentServiceName() {
      if (!this.movment || !this.movment.service) return "N/A";
      return this.movment.service.name;
    }
  },
  methods: {
    open(movmentId) {
      this.movmentId = movmentId;
      this.selectedService = "";
      this.movment = null;
      this.show = true;
      this.fetchMovmentInfo();
      this.fetchServicesByDepartement();
    },
    close() {
      this.show = false;
    },
    async fetchMovmentInfo() {
      try {
        const res = await movmentService.getMovment(this.movmentId);
        if (res.data && res.data.data) {
          this.movment = res.data.data;
        }
      } catch (error) {
        console.error("Erreur chargement mouvement:", error);
      }
    },
    async fetchServicesByDepartement() {
      try {
        const res = await Axios.get("/administration/departments/get/" + this.selectedDepartment);
        this.services = res.data.data;
      } catch (error) {
        console.error(error);
      }
    },
    async switchService() {
      if (this.isSubmitting) return;
      this.isSubmitting = true;
      
      try {
        await Axios.post("/switch-services", {
          movments_id: this.movmentId,
          selectedService_id: this.selectedService,
        });

        this.$toast.success("Patient orienté avec succès !", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
        });

        this.$emit("success");
        this.close();

      } catch (error) {
        console.error(error);
        this.$toast.error("Erreur lors de l'orientation");
      } finally {
        this.isSubmitting = false;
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
}
.custom-select-premium:focus {
  border-color: #ffc107;
  box-shadow: 0 0 0 4px rgba(255, 193, 7, 0.1);
  background-color: #fff;
}
.btn-warning {
  background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
  border: none;
}
.btn-warning:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(255, 152, 0, 0.3) !important;
}
.patient-banner {
  box-shadow: 0 4px 15px rgba(1, 28, 97, 0.15);
}
.transition-all {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.gap-2 {
  gap: 0.75rem;
}
</style>
