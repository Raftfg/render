<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <div class="card">
          <div class="card-body">

            <div class="role-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
              <div class="mb-3 mb-md-0">
                <h3 class="role-title mb-1" style="color: #011c61; font-weight: 700;">Liste des packs d'assurance</h3>
                <p class="role-subtitle mb-0 text-muted">
                  Gérez les différents packs de votre établissement.
                </p>
              </div>
              <div class="text-md-right">
                <router-link to="/pack/create">
                  <button
                    type="button"
                    class="btn role-primary-btn d-inline-flex align-items-center"
                  >
                    <i class="mdi mdi-plus-circle-outline mr-2"></i>
                    Ajouter un pack
                  </button>
                </router-link>
              </div>
            </div>
            <div class="table-responsive mt-2 ">
              <table id="order-listing" ref="myTable" class="table table-bordered">
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>Pack</th>
                    <th>Pourcentage</th>
                    <th>Assurance</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(pack, index) in packs" :key="pack.uuid">
                    <td>{{ index + 1 }}</td>
                    <td style="text-transform: uppercase">{{ pack.designation }} </td>
                    <td>{{ pack.percentage }} %</td>
                    <td style="text-transform: uppercase">{{ pack.insurances.name }}</td>
                    <td class="text-right" width="50px">
                      <div class="btn-group btn-group-sm" role="group">
                        <button id="btnGroupDrop1" type="" style="padding: 0px 10px" class="btn btn-light dropdown-toggle"
                          data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                          &nbsp;
                          <i class="fa fa-tasks" aria-hidden="true"></i> &nbsp;
                        </button>
                        <div class="dropdown-menu action-button-div" aria-labelledby="btnGroupDrop1"
                          style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%)">
                          <a @click="update(pack.uuid)">
                            <button class="dropdown-item font-weight-bold" style="color: black;" data-toggle="modal"
                              data-target="#updateCategoryModal">
                              <i class="fa fa-pencil-square-o" aria-hidden="true"></i>
                              Modifier
                            </button></a>

                          <hr class="m-1" />
                          <button @click="supprimer(index)" class="dropdown-item text-danger font-weight-bold">
                            <i class="mdi mdi mdi-delete menu-icon"></i>
                            Supprimer
                          </button>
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

    <!-- Modal de Confirmation de Suppression -->
    <div class="modal fade" id="confirmDeleteModal" tabindex="-1" role="dialog" aria-labelledby="confirmDeleteModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content custom-modal">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold" id="confirmDeleteModalLabel">Confirmation de la suppression</h5>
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
          <div class="modal-footer border-top-0 d-flex justify-content-between p-4">
            <button type="button" class="btn btn-light rounded-pill px-4 font-weight-bold" data-dismiss="modal">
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
// import "@/assets/vendors/mdi/css/materialdesignicons.min.css";

import $ from "jquery";

// Rendre jQuery global avant d'initialiser DataTables
window.$ = window.jQuery = $;

import "datatables.net-bs4";
import FrenchTranslation from "@/assets/datatable/French.json";
import "bootstrap/dist/js/bootstrap.bundle.js";
import { packService } from "@/_services";
import { insuranceService } from "@/_services";

export default {
  name: "list-assurance",

  data() {
    return {

      table: null,
      packs: [],
      deleteIndex: null,
      deleteName: "",
      errors: null,
    };
  },

  mounted() {
    packService.getPack(this.uuid).then((res) => {
      this.pack = res.data.data;
      this.pack.uuid = this.uuid;
    });


      packService.getAllPacks().then((res) => {
      this.packs = res.data.data;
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
    update(uuid) {
      this.$router.push("/pack/update/" + uuid);
    },
    supprimer(index) {
      this.deleteIndex = index;
      this.deleteName = this.packs[index].designation;
      $("#confirmDeleteModal").modal("show");
    },
    confirmDelete() {
      const index = this.deleteIndex;
      if (index !== null) {
        packService.deletePack(this.packs[index].uuid)
          .then((res) => {
            this.packs.splice(index, 1);
            this.$toast.success("Pack supprimé avec succès !", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
            });
          })
          .catch((err) => {
            this.$toast.error("Erreur lors de la suppression", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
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

.card .card-title {
  text-transform: none;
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
  color: #fff;
  box-shadow: 0 6px 15px rgba(1, 28, 97, 0.3);
}

.role-primary-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

tbody tr:hover {
  background-color: #f8f9ff;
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
