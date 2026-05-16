<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <div class="card">
          <div class="card-body">
            <!-- <h4 class="card-title">Liste des assurances Compagnies</h4> -->
            <div class="role-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
              <div class="mb-3 mb-md-0">
                <h3 class="role-title mb-1" style="color: #011c61; font-weight: 700;">Liste des Packs de l'assurance <span style="text-transform: uppercase">{{ insurance.name }}</span></h3>
                <p class="role-subtitle mb-0 text-muted">
                  Visualisez et gérez les différents packs associés à cette compagnie.
                </p>
              </div>
              <div class="text-md-right">
                <router-link to="/assurance/list">
                  <button type="button" class="btn btn-light d-inline-flex align-items-center rounded-pill">
                    <i class="mdi mdi-arrow-left mr-2"></i>
                    Retour à la liste
                  </button>
                </router-link>
              </div>
            </div>
            <div class="table-responsive mt-2">
              <table id="order-listing" ref="myTable" class="table table-bordered">
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>Nom du pack</th>
                    <th>Pourcentage</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(pack, index) in packs" :key="index">
                    <td>{{ index + 1 }}</td>
                    <td style="text-transform: uppercase">{{ pack.designation }}</td>
                    <td style="text-transform: uppercase">{{ pack.percentage }}%</td>
                    <td class="text-center" width="50px">
                      <div class="btn-group btn-group-sm" role="group">
                        <button id="btnGroupDrop1" type="button" class="btn btn-outline-light medkey-action-toggle no-caret"
                          data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                          <i class="mdi mdi-dots-vertical" aria-hidden="true"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-right action-button-div" aria-labelledby="btnGroupDrop1"
                          style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%); min-width: 150px;">
                          <a @click="preparingForPackUpdate(pack.uuid)" class="dropdown-item"
                            style="cursor: pointer;" data-toggle="modal" data-target="#updatePackModal">
                            <i class="mdi mdi-pencil mr-2 text-warning"></i>
                            Modifier
                          </a>
                          <hr class="m-1" />
                          <a @click="supprimer(index)" class="dropdown-item text-danger"
                            style="cursor: pointer;" data-toggle="modal" data-target="#confirmDeleteModal">
                            <i class="mdi mdi-delete mr-2"></i>
                            Supprimer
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
    <div class="modal fade" id="updatePackModal" tabindex="-1" role="dialog" aria-hidden="true" style="z-index: 9999;">
      <div class="modal-dialog mt-5 shadow-lg">
        <div class="modal-content custom-modal shadow-lg">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold">Mettre à jour un pack</h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" @click="clearPackData" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4">
            <form class="forms-sample">
              <div class="form-group mb-4">
                <label for="designation" class="font-weight-bold">Nom du pack <span class="text-danger">*</span></label>
                <input :class="{
                  'form-control': true,
                  'is-invalid': formErrors.pack.designation.haveError,
                }" id="designation" type="text" minlength="5" maxlength="125" v-model="pack.designation"
                  placeholder="Entrez le nom du pack" required />
                <div class="invalid-feedback" v-if="formErrors.pack.designation.haveError">
                  {{ formErrors.pack.designation.message }}
                </div>
              </div>
              <div class="form-group mb-0">
                <label for="percentage" class="font-weight-bold">Pourcentage (%) <span class="text-danger">*</span></label>
                <input :class="{
                  'form-control': true,
                  'is-invalid': formErrors.pack.percentage.haveError,
                }" id="percentage" type="number" v-model="pack.percentage"
                  placeholder="Ex: 80" required />
                <div class="invalid-feedback" v-if="formErrors.pack.percentage.haveError">
                  {{ formErrors.pack.percentage.message }}
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer border-top d-flex justify-content-between p-3 bg-white rounded-bottom">
            <button class="btn btn-outline-secondary rounded-pill px-4 font-weight-bold" data-dismiss="modal" @click="clearPackData">
              Annuler
            </button>

            <button type="submit" class="btn role-primary-btn rounded-pill px-5 font-weight-bold" @click="updatePack">
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>


    <div class="modal fade" id="confirmDeleteModal" tabindex="-1" role="dialog" aria-labelledby="confirmDeleteModalLabel"
      aria-hidden="true" style="z-index: 9999;">
      <div class="modal-dialog mt-5">
        <div class="modal-content custom-modal shadow-lg">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold" id="confirmDeleteModalLabel">
              Confirmation de la suppression
            </h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4 text-center">
            <i class="mdi mdi-alert-circle-outline text-danger mb-3" style="font-size: 3rem;"></i>
            <p class="mb-0 px-3">
              Êtes-vous sûr de vouloir supprimer le pack <strong>{{ deleteName }}</strong> ? 
              Cette action est irréversible.
            </p>
          </div>
          <div class="modal-footer border-top d-flex justify-content-between p-3 bg-white rounded-bottom">
            <button type="button" class="btn btn-outline-secondary rounded-pill px-4 font-weight-bold" data-dismiss="modal">
              Annuler
            </button>
            <button type="button" class="btn btn-danger rounded-pill px-5 font-weight-bold shadow-sm" @click="confirmDelete">
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>



  </section>
</template>

<script>
import $ from "jquery";

import "../../../node_modules/datatables.net-dt";
import "../../../node_modules/datatables.net-bs4/js/dataTables.bootstrap4";
import FrenchTranslation from "@/assets/datatable/French.json";
import "../../../node_modules/bootstrap/dist/js/bootstrap.js";
import "../../../node_modules/bootstrap/dist/js/bootstrap.min.js";
require("datatables.net-dt");
import { packService } from "@/_services";
import { insuranceService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";
export default {
  name: "detail",
  props: ["uuid"],
  data() {
    return {
      packs: [],
      insurance: {},
      insurance_id: "",
      pack: {},
      deleteIndex: null,
      deleteName: "",
      table: null,
      formErrors: {
        pack: {
          designation: {
            haveError: false,
            message: "",
          },
          percentage: {
            haveError: false,
            message: "",
          },
        },
      },
    };
  },

  mounted() {
    // Récupérer les détails de l'assurance
    insuranceService.getInsurance(this.uuid).then((res) => {
      this.insurance = res.data.data;
      this.insurance_id = this.uuid;


    });

    // Récupérer les packs associés à l'assurance
    packService.getPackByAssurance(this.uuid).then((res) => {
      this.packs = res.data;
      this.$nextTick(() => {
        $(this.$refs.myTable).DataTable({
          dom:
            '<"row mb-0"<"col-md-6"l><"col-md-6"f>>' +
            '<"row"<"col-md-12"tr>>' +
            '<"row"<"col-md-6"i><"col-md-6"p>>',
          pageLength: 10,
          language: FrenchTranslation,
        });
      });
    }).catch((error) => {
      console.error(error);
    });
  },
  methods: {
    // update(uuid) {
    //   this.$router.push("/assurance/detail/" + uuid);
    // },
    // create(uuid) {
    //   this.$router.push("/assurance/create/" + uuid);
    // },
    refreshPacks() {
      packService.getPackByAssurance(this.insurance_id).then((res) => {
        this.packs = res.data;
      });
    },
    clearPackData() {
      this.pack = {
        designation: "",
        percentage: "",
      };
    },
    preparingForPackUpdate(uuid) {
      packService.getPack(uuid).then((res) => {
        this.pack = res.data.data;
        this.pack.uuid = uuid;
      });
    },
    clearPackError() {
      this.formErrors = {
        pack: {
          designation: {
            haveError: false,
            message: "",
          },
          percentage: {
            haveError: false,
            message: "",
          },
        },
      };
    },
    clearData() {
      this.clearPackData();
      this.clearPackError();
    },
    updatePack() {
      this.clearPackError();
      // this.pack.insurances_id = this.insurance_id;
      // if (this.pack.insurances) {
      //   delete this.pack.insurances;
      //   delete this.pack.users;

      // }
      const packInsurance = {
        designation: this.pack.designation,
        percentage: this.pack.percentage,
        insurances_id: this.insurance_id,
        uuid: this.pack.uuid,
      };

      // console.log(packInsurance);
     
      packService
        .updatePack(packInsurance)
        .then((response) => {
          //Reset form field and errors and refresh categories tab
          this.clearData();
          this.refreshPacks();

          // Close the "Update Category" modal
          $('#updatePackModal').modal('hide');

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
            this.formErrors.pack.designation.message = error.response.data.errors.designation[0];
            this.formErrors.pack.designation.haveError = true;
            this.formErrors.pack.percentage.message = error.response.data.errors.percentage[0];
            this.formErrors.pack.percentage.haveError = true;
          }
          catch (error) {
          }
        });
    },

    supprimer(index) {
      this.deleteIndex = index;
      this.deleteName = this.packs[index].designation;
      $("#confirmDeleteModal").modal("show");
    },

    confirmDelete() {
      const index = this.deleteIndex;
      const name = this.deleteName;
      if (index !== null) {
        packService
          .deletePack(this.packs[index].uuid)
          .then((res) => {
            this.packs.splice(index, 1);
            this.$toast.success('Pack supprimé avec succès!', {  // Ajout du message de succès
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
              bodyStyle: {
                borderRadius: "10px",
                backgroundColor: "#f0f0f0",
                color: "green",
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

fieldset {
  /* border: 1px solid #ccc; */

  padding: 10px;
  margin-bottom: 2px;
  border-radius: 5px;
  box-shadow: #f5f5f5;
  background-color: #f5f5f5;
  padding: 16px;
}

legend {
  font-size: 12px;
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
  box-shadow: 0 4px 10px rgba(1, 28, 97, 0.25);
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

.table-responsive {
  overflow: visible !important;
}

.btn-group {
  position: static;
}

.action-button-div {
  position: absolute;
  top: auto;
  right: 15px; /* Ajustez selon vos besoins */
  z-index: 1050;
}

tbody tr:hover {
  background-color: #f8f9ff;
}
</style>
