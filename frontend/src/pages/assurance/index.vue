<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <div class="card">
          <div class="card-body">
            <div class="role-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
              <div class="mb-3 mb-md-0">
                <h3 class="role-title mb-1" style="color: #011c61; font-weight: 700;">Liste des assurances</h3>
                <p class="role-subtitle mb-0 text-muted">
                  Gérez les différentes assurances de votre établissement.
                </p>
              </div>
              <div class="text-md-right">
                <button
                  type="button"
                  class="btn role-primary-btn d-inline-flex align-items-center"
                  data-toggle="modal"
                  data-target="#addInsuranceModal"
                >
                  <i class="mdi mdi-plus-circle-outline mr-2"></i>
                  Ajouter une assurance
                </button>
              </div>
            </div>
            <div class="table-responsive mt-2">
              <table id="order-listing" ref="myTable" class="table table-bordered">
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>Assurance</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(insurance, index) in insurances" :key="insurance.uuid">
                    <td>{{ index + 1 }}</td>
                    <td style="text-transform: uppercase">{{ insurance.name }}</td>
                    <td class="text-center" width="50px">
                      <div class="btn-group btn-group-sm" role="group">
                        <button id="btnGroupDrop1" type="button" class="btn btn-outline-light medkey-action-toggle no-caret"
                          data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                          <i class="mdi mdi-dots-vertical" aria-hidden="true"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-right action-button-div" aria-labelledby="btnGroupDrop1"
                          style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%)">
                          <a @click="detail(insurance.uuid)" class="dropdown-item" style="cursor: pointer;">
                             <i class="mdi mdi-briefcase-outline mr-2 text-primary"></i>
                             <span>Liste des packs</span>
                          </a>
                          <a @click="create(insurance.uuid)" class="dropdown-item" style="cursor: pointer;">
                             <i class="mdi mdi-plus-circle-outline mr-2 text-success"></i>
                             <span>Ajouter pack</span>
                          </a>
                          <a @click="preparingForInsuranceUpdate(insurance.uuid)"
                            class="dropdown-item" style="cursor: pointer;" data-toggle="modal"
                            data-target="#updateInsuranceModal">
                            <i class="mdi mdi-pencil mr-2 text-warning"></i>
                            <span>Modifier</span>
                          </a>
                          <hr class="m-1" />
                          <a @click="supprimer(index)" class="dropdown-item text-danger"
                            style="cursor: pointer;" data-toggle="modal" data-target="#confirmDeleteModal">
                            <i class="mdi mdi-delete mr-2"></i>
                            <span>Supprimer</span>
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
    <!-- Modal -->
    <div class="modal fade" id="addInsuranceModal" ref="addInsuranceModal" style="z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content custom-modal">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold">Ajouter une assurance</h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" @click="clearData" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4">
            <form class="forms-sample" @submit.prevent="createInsurance">
              <div class="form-group mb-4">
                <label for="name" class="font-weight-bold">Nom <span class="text-danger">*</span></label>
                <input :class="{
                  'form-control': true,
                  'form-control-lg': true,
                  'is-invalid': formErrors.insurance.name.haveError,
                }" id="name" type="text" minlength="5" maxlength="125" v-model="insurance.name"
                  placeholder="Entrez le nom de l'assurance" required />
                <div class="invalid-feedback" v-if="formErrors.insurance.name.haveError">
                  {{ formErrors.insurance.name.message }}
                </div>
              </div>
              <div class="d-flex justify-content-between mt-4">
                <button type="button" class="btn btn-light btn-lg rounded-pill px-4 font-weight-bold" data-dismiss="modal" @click="clearData">
                  Annuler
                </button>
                <button type="submit" class="btn role-primary-btn btn-lg rounded-pill px-5 font-weight-bold">
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal fade" id="updateInsuranceModal" style="z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content custom-modal">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold">Mettre à jour une assurance</h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" @click="clearInsuranceData" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4">
            <form class="forms-sample" @submit.prevent="updateInsurance">
              <div class="form-group mb-4">
                <label for="name" class="font-weight-bold">Nom <span class="text-danger">*</span></label>
                <input :class="{
                  'form-control': true,
                  'form-control-lg': true,
                  'is-invalid': formErrors.insurance.name.haveError,
                }" id="name" type="text" minlength="5" maxlength="125" v-model="insurance.name"
                  placeholder="Mettez à jour l'assurance" required />
                <div class="invalid-feedback" v-if="formErrors.insurance.name.haveError">
                  {{ formErrors.insurance.name.message }}
                </div>
              </div>
              <div class="d-flex justify-content-between mt-4">
                <button type="button" class="btn btn-light btn-lg rounded-pill px-4 font-weight-bold" data-dismiss="modal" @click="clearInsuranceData">
                  Annuler
                </button>
                <button type="submit" class="btn role-primary-btn btn-lg rounded-pill px-5 font-weight-bold">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal  -->

    <div class="modal fade" id="confirmDeleteModal" tabindex="-1" role="dialog" aria-labelledby="confirmDeleteModalLabel"
      aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="confirmDeleteModalLabel">
              Confirmation de la suppression
            </h5>
            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body">
            La suppression de cette assurance entraînera immédiatement la suppression de tous les packs à
           <strong>{{ deleteName }}</strong> . Confirmez-vous cette action ?
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-rounded" data-dismiss="modal">
              Annuler
            </button>
            <button type="button" class="btn btn-danger btn-medpay-gray" @click="confirmDelete">
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>



  </section>
</template>
<script>
// import "@/assets/vendors/mdi/css/materialdesignicons.min.css";

import $ from "jquery";

// Rendre jQuery global avant d'initialiser DataTables
window.$ = window.jQuery = $;

import "datatables.net-bs4";
import FrenchTranslation from "@/assets/datatable/French.json";
import "bootstrap/dist/js/bootstrap.bundle.js";

import { insuranceService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";

export default {
  name: "list-assurance",

  data() {
    return {
      insurances: [],
      insurance: {
        name: "",
      },
      deleteIndex: null,
      deleteName: "",
      table: null,
      formErrors: {
        insurance: {
          name: {
            haveError: false,
            message: "",
          },
        },
      },
    };
  },

  mounted() {
    insuranceService.getAllInsurances().then((res) => {
      this.insurances = res.data.data;
      this.$nextTick(() => {
        $(this.$refs.myTable).DataTable({
          dom:
            '<"row mb-0"<"col-md-6"l><"col-md-6"f>>' +
            '<"row"<"col-md-12"tr>>' +
            '<"row"<"col-md-6"i><"col-md-6"p>>',
          pageLength: 10, // Définir le nombre de résultats par page
          language: FrenchTranslation,
        });
      });
    });
  },
  methods: {
    detail(uuid) {
      this.$router.push("/assurance/detail/" + uuid);
    },
    create(uuid) {
      this.$router.push("/assurance/create/" + uuid);
    },
    refreshInsurances() {
      insuranceService.getAllInsurances().then((res) => {
        this.insurances = res.data.data;
      });
    },
    clearInsuranceData() {
      this.insurance = {
        name: "",
      };
    },
    preparingForInsuranceUpdate(uuid) {
      insuranceService.getInsurance(uuid).then((res) => {
        this.insurance = res.data.data;
        this.insurance.uuid = uuid;
      });
    },
    clearInsuranceError() {
      this.formErrors = {
        insurance: {
          name: {
            haveError: false,
            message: "",
          },
        },
      };
    },
    clearData() {
      this.clearInsuranceData();
      this.clearInsuranceError();
    },

    createInsurance() {
      this.clearInsuranceError();

      insuranceService
        .addInsurance(this.insurance)
        .then((response) => {
          //Reset form field and errors and refresh categories tab
          this.clearData();
          this.refreshInsurances();

          // Close the "Add Category" modal
          $('#addInsuranceModal').modal('hide');

          this.$toast.success("Enregistrement effectué avec succès !", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
            bodyStyle: {
              borderRadius: "10px",
              backgroundColor: "#f0f0f0",
              color: "#333",
              fontWeight: "bold",
            },
          });
        })
        .catch((error) => {
          // Traitement en cas d'erreur
          try {
            this.formErrors.insurance.name.message = error.response.data.errors.name[0];
            this.formErrors.insurance.name.haveError = true;
          }
          catch (error) {
          }
        });
    },
    updateInsurance() {
      this.clearInsuranceError();

      insuranceService
        .updateInsurance(this.insurance)
        .then((response) => {
          //Reset form field and errors and refresh categories tab
          this.clearData();
          this.refreshInsurances();

          // Close the "Update Category" modal
          $('#updateInsuranceModal').modal('hide');

          this.$toast.success("Modification effectuée avec succès !", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
            bodyStyle: {
              borderRadius: "10px",
              backgroundColor: "#f0f0f0",
              color: "#333",
              fontWeight: "bold",
            },
          });
        })
        .catch((error) => {
          // Traitement en cas d'erreur
          try {
            this.formErrors.insurance.name.message = error.response.data.errors.name[0];
            this.formErrors.insurance.name.haveError = true;
          }
          catch (error) {
          }
        });
    },

    supprimer(index) {
      this.deleteIndex = index;
      this.deleteName = this.insurances[index].name;
      $("#confirmDeleteModal").modal("show");
    },

    confirmDelete() {
      const index = this.deleteIndex;
      const name = this.deleteName;
      if (index !== null) {
        insuranceService
          .deleteInsurance(this.insurances[index].uuid)
          .then((res) => {
            this.insurances.splice(index, 1);
            this.$toast.success(res.data.data.message, {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
              bodyStyle: {
                borderRadius: "10px",
                backgroundColor: "#f0f0f0",
                color: "red",
                fontWeight: "bold",
              },
            });
          })
          .catch((err) => {
            this.$toast.error(err.response.data.data.message, {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
              bodyStyle: {
                borderRadius: "10px",
                backgroundColor: "#ff0000",
                color: "fff",
                fontWeight: "bold",
              },
            });
          })
          .finally(() => {
            this.deleteIndex = null;
            this.deleteName = "";
            $("#confirmDeleteModal").modal("hide");
          });
      }
    },
  },
};
</script>

<style scoped>
@import "../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
/* @import '../../../node_modules/datatables.net-dt/css/jquery.dataTables.css'; */

@import "../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

select {
  cursor: pointer;
  height: 43px !important;
}

input[type="radio"].demo6 {
  display: none;
}

input[type="radio"].demo6+label {
  position: relative;
  padding-left: 1.3rem;
}

input[type="radio"].demo6+label::before,
input[type="radio"].demo6+label::after {
  display: block;
  position: absolute;
  box-sizing: border-box;
  content: "";
  border-radius: 1rem;
}

input[type="radio"].demo6+label::before {
  bottom: 0;
  left: 0;
  border: 1px solid #ccc;
  background-color: #eee;
  width: 1rem;
  height: 1rem;
}

input[type="radio"].demo6+label::after {
  bottom: 3px;
  left: 3px;
  width: calc(1rem - 6px);
  height: calc(1rem - 6px);
}

input[type="radio"].demo6:checked+label::after {
  background-color: #45c28e;
}

input[type="checkbox"].demo2 {
  display: none;
}

input[type="checkbox"].demo2+label::before {
  content: "";
  border: 1px solid #45c28e;
  padding: 0 0.6rem;
  margin-right: 0.3rem;
}

input[type="checkbox"].demo2:checked+label::before {
  background-color: #45c28e;
}

.custom-modal {
  border: none;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 15px 35px rgba(0,0,0,0.2);
}

.custom-modal-header {
  background-color: #011c61;
  border-bottom: none;
  padding: 1.25rem;
}

.role-primary-btn {
  background-color: #011c61;
  border-color: #011c61;
  border-radius: 999px;
  font-weight: 600;
  padding: 0.6rem 1.8rem;
  color: #fff;
  transition: all 0.2s ease;
}

.role-primary-btn:hover:not(:disabled) {
  background-color: #022a8a !important;
  border-color: #022a8a !important;
  transform: translateY(-1px);
}

.role-primary-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* modal suppression  */
#confirmDeleteModal .modal-dialog {
  max-width: 500px;
  border-radius: 10px;
}

#confirmDeleteModal .modal-content {
  border: none;
  border-radius: 10px;
  box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);
}

#confirmDeleteModal .modal-header {
  background-color: #f8f9fa;
  border-radius: 10px 10px 0 0;
  border-bottom: none;
}

#confirmDeleteModal .close {
  font-size: 24px;
  color: #6c757d;
}

#confirmDeleteModal .alert {
  border-radius: 10px;
}

#confirmDeleteModal .alert p {
  margin-bottom: 0;
  font-weight: bold;
}

#confirmDeleteModal .modal-body {
  padding: 20px;
}

#confirmDeleteModal .modal-title {
  margin-bottom: 10px;
  font-size: 18px;
  font-weight: bold;
}

.card .card-title {
  text-transform: none;
}

#confirmDeleteModal .modal-value {
  margin-bottom: 10px;
  font-size: 16px;
}

#confirmDeleteModal .modal-footer {
  border-top: none;
  background-color: #f8f9fa;
  border-radius: 0 0 10px 10px;
}

#confirmDeleteModal .btn-danger {
  background-color: #dc3545;
  border-color: #dc3545;
}

#confirmDeleteModal .btn-danger:hover,
#confirmDeleteModal .btn-danger:focus {
  background-color: #c82333;
  border-color: #bd2130;
}
</style>
