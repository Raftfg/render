<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-12 grid-margin">
        <div class="card"></div>
      </div>
    </div>
    <div class="page-header">
      <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
          <li class="breadcrumb-item">
            <a href="javascript:void(0);" class="text-dark font-weight-bold"
              >Tableau de board</a
            >
          </li>
          <li class="breadcrumb-item active" aria-current="page">
            Gestion des contrats
          </li>
          <li
            class="breadcrumb-item active font-weight-bold"
            style="color: #011c61 !important;"
            aria-current="page"
          >
            Modifier
          </li>
        </ol>
      </nav>
    </div>

    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card">
          <div class="card-body">
            <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
              Modifier le contrat
            </h3>
            <form
              v-if="loaded"
              class="forms-sample row"
              @submit.prevent="updateContrat"
            >
              <div class="col-md-6">
                <div class="form-group">
                  <label>Employé <span style="color: red">*</span></label>
                  <select
                    v-model="contrat.employee_uuid"
                    :class="{ 'is-invalid': formErrors.errorEmployee }"
                    @change="formErrors.errorEmployee = false"
                    class="form-control"
                  >
                    <option value="" disabled selected>
                      Sélectionner un employé
                    </option>
                    <option
                      v-for="emp in employers"
                      :key="emp.uuid"
                      :value="emp.uuid"
                    >
                      {{ emp.last_name }} {{ emp.first_name }}
                    </option>
                  </select>
                  <div class="invalid-feedback" v-if="formErrors.errorEmployee">
                    Ce champs est requis
                  </div>
                </div>

                <div class="form-group">
                  <label
                    >Type de contrat <span style="color: red">*</span></label
                  >
                  <select
                    v-model="contrat.employment_type"
                    :class="{ 'is-invalid': formErrors.errorType }"
                    @change="formErrors.errorType = false"
                    class="form-control"
                  >
                    <option value="" disabled>Sélectionner un type</option>
                    <option value="CDI">CDI</option>
                    <option value="CDD">CDD</option>
                    <option value="Stage">Stage</option>
                    <option value="Prestataire">Prestataire</option>
                    <option value="Autre">Autre</option>
                  </select>
                  <div class="invalid-feedback" v-if="formErrors.errorType">
                    Ce champs est requis
                  </div>
                </div>

                <div class="form-group">
                  <label
                    >Salaire (Mensuel / Forfait)
                    <span style="color: red">*</span></label
                  >
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    :class="{ 'is-invalid': formErrors.errorSalary }"
                    @input="formErrors.errorSalary = false"
                    class="form-control"
                    placeholder="Montant du salaire"
                    v-model="contrat.salary"
                  />
                  <div class="invalid-feedback" v-if="formErrors.errorSalary">
                    Ce champs est requis et doit être un nombre valide
                  </div>
                </div>
              </div>

              <div class="col-md-6">
                <div class="form-group">
                  <label>Date de début <span style="color: red">*</span></label>
                  <input
                    type="date"
                    :class="{ 'is-invalid': formErrors.errorStartDate }"
                    @input="formErrors.errorStartDate = false"
                    class="form-control"
                    v-model="contrat.employment_start_date"
                  />
                  <div
                    class="invalid-feedback"
                    v-if="formErrors.errorStartDate"
                  >
                    Ce champs est requis
                  </div>
                </div>

                <div class="form-group">
                  <label>Date de fin</label>
                  <input
                    type="date"
                    class="form-control"
                    v-model="contrat.employment_end_date"
                  />
                  <small class="form-text text-muted"
                    >Facultatif (Laissez vide pour un CDI)</small
                  >
                </div>
              </div>

              <div class="d-flex justify-content-between col-12 flex-row mt-4">
                <button
                  type="button"
                  @click="cancel"
                  class="btn btn-danger btn-medpay-gray"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  class="btn btn-warning mr-2"
                  :disabled="submitting"
                >
                  <span v-if="submitting">Modification en cours...</span>
                  <span v-else>Modifier</span>
                </button>
              </div>
            </form>
            <div v-else class="text-center">
              <p>Chargement des données...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { contratService, employerService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";

export default {
  name: "update-contrat",
  props: ["uuid"],
  data() {
    return {
      employers: [],
      loaded: false,
      submitting: false,
      contrat: {
        uuid: "",
        employee_uuid: "",
        employment_type: "",
        salary: "",
        employment_start_date: "",
        employment_end_date: "",
      },
      formErrors: {
        errorEmployee: false,
        errorType: false,
        errorSalary: false,
        errorStartDate: false,
      },
    };
  },
  mounted() {
    this.loadEmployersAndContrat();
  },
  methods: {
    async loadEmployersAndContrat() {
      try {
        const resEmp = await employerService.getAllEmployers();
        this.employers = resEmp?.data?.data || [];

        const resContrat = await contratService.getContrat(this.uuid);
        const data = resContrat?.data?.data;
        if (data) {
          this.contrat.uuid = data.uuid;
          // ContratResource returns the relation as 'employer' which is the Employee
          this.contrat.employee_uuid = data.employer?.uuid || "";
          this.contrat.employment_type = data.employment_type || "";
          this.contrat.salary = data.salary || "";
          this.contrat.employment_start_date = data.employment_start_date || "";
          this.contrat.employment_end_date = data.employment_end_date || "";
        }
        this.loaded = true;
      } catch (e) {
        console.error("Erreur de chargement", e);
        this.$toast.error("Impossible de charger les détails du contrat.");
        this.$router.push("/contrat/list");
      }
    },
    cancel() {
      this.$router.push("/contrat/list");
    },
    async updateContrat() {
      let isValid = true;
      this.formErrors = {
        errorEmployee: false,
        errorType: false,
        errorSalary: false,
        errorStartDate: false,
      };

      if (!this.contrat.employee_uuid) {
        this.formErrors.errorEmployee = true;
        isValid = false;
      }
      if (!this.contrat.employment_type) {
        this.formErrors.errorType = true;
        isValid = false;
      }
      if (!this.contrat.salary || this.contrat.salary < 0) {
        this.formErrors.errorSalary = true;
        isValid = false;
      }
      if (!this.contrat.employment_start_date) {
        this.formErrors.errorStartDate = true;
        isValid = false;
      }

      if (!isValid) return;

      this.submitting = true;

      // Backend expects employee_id (via attribute mapping logic in controller)
      const dataToSubmit = {
        ...this.contrat,
        employee_id: this.contrat.employee_uuid,
      };

      try {
        await contratService.updateContrat(dataToSubmit);
        this.$toast.success("Contrat modifié avec succès !", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
          bodyStyle: {
            borderRadius: "10px",
            backgroundColor: "#f0f0f0",
            color: "#333",
            fontWeight: "bold",
          },
        });
        this.$router.push("/contrat/list");
      } catch (err) {
        console.error(err);
        this.$toast.error("Erreur lors de la modification du contrat.", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
        });
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<style scoped>
.btn-medpay-gray {
  border: 3px solid #a00808 !important;
  background-color: #a00808;
  color: white;
}
.btn-medpay-green {
  border: 3px solid #011c61 !important;
  border-radius: 25px !important;
  width: 200px !important;
  box-shadow: none !important;
  font-weight: 700 !important;
  font-size: 16px !important;
  color: white !important;
  background-color: #011c61 !important;
  padding: 0.685rem 0.49rem !important;
}

.btn-medpay-green:hover {
  color: #011c61 !important;
  background-color: #ffffff !important;
  border-color: #011c61 !important;
}
</style>
