<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <div class="card">
          <div class="card-body p-4">
            <div class="role-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
              <div class="mb-3 mb-md-0">
                <h3 class="role-title mb-1" style="color: #011c61; font-weight: 700;">Liste des rôles</h3>
                <p class="role-subtitle mb-0 text-muted">
                  Gérez les différents rôles d'accès de votre établissement.
                </p>
              </div>
              <div class="text-md-right">
                <button
                  type="button"
                  class="btn role-primary-btn d-inline-flex align-items-center"
                  data-toggle="modal"
                  data-target="#addRoleModal"
                >
                  <i class="mdi mdi-plus-circle-outline mr-2"></i>
                  Ajouter un rôle
                </button>
              </div>
            </div>
            <div class="table-responsive mt-2">
              <table
                id="order-listing"
                ref="myTable"
                class="table table-bordered"
              >
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>Nom</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(role, index) in roles" :key="role.uuid">
                    <td>{{ index + 1 }}</td>
                    <td style="text-transform: uppercase">{{ role.name }}</td>
                    <td class="text-right config-action-cell">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light config-action-toggle dropdown-toggle"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                        >
                          <i class="mdi mdi-dots-vertical text-dark" aria-hidden="true"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-right config-action-menu shadow-lg">
                          <a
                            @click="preparingForRoleUpdate(role.uuid)"
                            class="dropdown-item"
                            title="Modifier"
                            data-toggle="modal"
                            data-target="#updateRoleModal"
                          >
                            <i class="mdi mdi-pencil text-primary"></i>
                            <span>Modifier le rôle</span>
                          </a>
                          <hr class="m-1" />
                          <a
                            @click="supprimer(index)"
                            class="dropdown-item text-danger"
                            title="Supprimer"
                            data-toggle="modal"
                            data-target="#confirmDeleteModal"
                          >
                            <i class="mdi mdi-delete"></i>
                            <span>Supprimer le rôle</span>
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
    <div class="modal fade" id="addRoleModal" ref="addRoleModal" style="z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content custom-modal">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold">Ajouter un rôle</h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" aria-label="Close" @click="clearData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4">
            <form class="forms-sample" @submit.prevent="createRole">
              <div class="form-group mb-4">
                <label for="name" class="font-weight-bold">Nom du rôle <span class="text-danger">*</span></label>
                <input
                  :class="{
                    'form-control': true,
                    'form-control-lg': true,
                    'is-invalid': formErrors.role.name.haveError,
                  }"
                  id="name"
                  type="text"
                  minlength="3"
                  maxlength="125"
                  v-model="role.name"
                  placeholder="Ex: Administrateur"
                  required
                />
                <div
                  class="invalid-feedback"
                  v-if="formErrors.role.name.haveError"
                >
                  {{ formErrors.role.name.message }}
                </div>
              </div>
              <div class="d-flex justify-content-between mt-4">
                <button
                  type="button"
                  class="btn btn-light btn-lg rounded-pill px-4 font-weight-bold"
                  data-dismiss="modal"
                  @click="clearData"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  class="btn role-primary-btn btn-lg rounded-pill px-5 font-weight-bold"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
    <!-- Modal -->
    <div class="modal fade" id="updateRoleModal" style="z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content custom-modal">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold">Modifier le rôle</h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" aria-label="Close" @click="clearRoleData">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4">
            <form class="forms-sample" @submit.prevent="updateRole">
              <div class="form-group mb-4">
                <label for="nameUpdate" class="font-weight-bold">Nom du rôle <span class="text-danger">*</span></label>
                <input
                  :class="{
                    'form-control': true,
                    'form-control-lg': true,
                    'is-invalid': formErrors.role.name.haveError,
                  }"
                  id="nameUpdate"
                  type="text"
                  minlength="3"
                  maxlength="125"
                  v-model="role.name"
                  placeholder="Ex: Administrateur"
                  required
                />
                <div
                  class="invalid-feedback"
                  v-if="formErrors.role.name.haveError"
                >
                  {{ formErrors.role.name.message }}
                </div>
              </div>
              <div class="d-flex justify-content-between mt-4">
                <button
                  type="button"
                  class="btn btn-light btn-lg rounded-pill px-4 font-weight-bold"
                  data-dismiss="modal"
                  @click="clearRoleData"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  class="btn role-primary-btn btn-lg rounded-pill px-5 font-weight-bold"
                >
                  Mettre à jour
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal  -->
    <div
      class="modal fade"
      id="confirmDeleteModal"
      tabindex="-1"
      role="dialog"
      aria-labelledby="confirmDeleteModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="confirmDeleteModalLabel">
              Confirmation de la suppression
            </h5>
            <button
              type="button"
              class="close"
              data-dismiss="modal"
              aria-label="Close"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body">
            Vous êtes sur le point de supprimer le rôle
            <strong>{{ deleteName }}</strong> . Confirmez-vous cette action ?
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary btn-rounded"
              data-dismiss="modal"
            >
              Annuler
            </button>
            <button
              type="button"
              class="btn btn-danger btn-medpay-gray"
              @click="confirmDelete"
            >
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

import { roleService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";

export default {
  name: "list-role",

  data() {
    return {
      today: new Date().toISOString().split("T")[0],
      selected: "",
      roles: [],
      role: {
        name: "",
      },
      name: "",
      table: null,
      deleteIndex: null,
      deleteName: "",
      formErrors: {
        role: {
          name: {
            haveError: false,
            message: "",
          },
        },
      },
    };
  },

  // methods: {
  //   showDetail() {
  //     $("#showDetail").modal("show");
  //   },
  // },

  mounted() {
    // roleService.getRole(this.uuid).then((res) => {
    //   this.role = res.data.data;
    //   this.role.uuid = this.uuid;
    // });
    roleService.getAllRoles().then((res) => {
      this.roles = res.data.data;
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
    // update(uuid) {
    //   this.$router.push("/user/role/update/" + uuid);
    // },
    refreshRoles() {
      roleService.getAllRoles().then((res) => {
        this.roles = res.data.data;
      });
    },
    clearRoleData() {
      this.role = {
        name: "",
      };
    },
    preparingForRoleUpdate(uuid) {
      const roleToUpdate = this.roles.find(r => r.uuid === uuid);
      if (roleToUpdate) {
          // On clone l'objet pour ne pas modifier la ligne directement avant la validation du serveur
          this.role = { ...roleToUpdate }; 
      }
    },
    clearRoleError() {
      this.formErrors = {
        role: {
          name: {
            haveError: false,
            message: "",
          },
        },
      };
    },
    clearData() {
      this.clearRoleData();
      this.clearRoleError();
    },

    createRole() {
      this.clearRoleError();

      roleService
        .addRole(this.role)
        .then((response) => {
          //Reset form field and errors and refresh categories tab
          this.clearData();
          this.refreshRoles();

          // Close the "Add Category" modal
          $("#addRoleModal").modal("hide");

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
            this.formErrors.role.name.message =
              error.response.data.errors.name[0];
            this.formErrors.role.name.haveError = true;
          } catch (error) {}
        });
    },
    updateRole() {
      this.clearRoleError();

      roleService
        .updateRole(this.role)
        .then((response) => {
          // Mettre à jour la grille localement
          const updatedRole = response.data?.data || response.data;
          const index = this.roles.findIndex(r => r.uuid === updatedRole.uuid);
          if (index !== -1) {
             this.$set(this.roles, index, { ...this.roles[index], ...updatedRole });
          } else {
             this.refreshRoles();
          }

          this.clearData();
          $("#updateRoleModal").modal("hide");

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
            this.formErrors.role.name.message =
              error.response.data.errors.name[0];
            this.formErrors.role.name.haveError = true;
          } catch (error) {}
        });
    },

    supprimer(index) {
      this.deleteIndex = index;
      this.deleteName = this.roles[index].name;
      $("#confirmDeleteModal").modal("show");
    },

    confirmDelete() {
      const index = this.deleteIndex;
      const name = this.deleteName;
      if (index !== null) {
        roleService
          .deleteRole(this.roles[index].uuid)
          .then((res) => {
            this.roles.splice(index, 1);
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
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
/* @import '../../../node_modules/datatables.net-dt/css/jquery.dataTables.css'; */

@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

select {
  cursor: pointer;
  height: 43px !important;
}

input[type="radio"].demo6 {
  display: none;
}

input[type="radio"].demo6 + label {
  position: relative;
  padding-left: 1.3rem;
}

input[type="radio"].demo6 + label::before,
input[type="radio"].demo6 + label::after {
  display: block;
  position: absolute;
  box-sizing: border-box;
  content: "";
  border-radius: 1rem;
}

input[type="radio"].demo6 + label::before {
  bottom: 0;
  left: 0;
  border: 1px solid #ccc;
  background-color: #eee;
  width: 1rem;
  height: 1rem;
}

input[type="radio"].demo6 + label::after {
  bottom: 3px;
  left: 3px;
  width: calc(1rem - 6px);
  height: calc(1rem - 6px);
}

input[type="radio"].demo6:checked + label::after {
  background-color: #011c61;
}

input[type="checkbox"].demo2 {
  display: none;
}

input[type="checkbox"].demo2 + label::before {
  content: "";
  border: 1px solid #011c61;
  padding: 0 0.6rem;
  margin-right: 0.3rem;
}

input[type="checkbox"].demo2:checked + label::before {
  background-color: #011c61;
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

.table-responsive {
  overflow-x: auto;
  overflow-y: visible;
  min-height: 250px;
}

.config-action-cell {
  width: 1%;
  white-space: nowrap;
  position: relative;
}

.config-action-toggle {
  border-radius: 999px;
  padding: 0.25rem 0.5rem;
  border-color: rgba(148, 163, 184, 0.5) !important;
  background-color: #ffffff;
}

.config-action-toggle:hover {
  background-color: rgba(1, 28, 97, 0.05);
  border-color: #011c61 !important;
}

.config-action-menu {
  min-width: 220px;
  padding: 0.5rem 0;
  border-radius: 0.6rem;
  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.25);
  border: 1px solid rgba(148, 163, 184, 0.3);
  background-color: #ffffff;
  z-index: 1050;
}

.config-action-menu .dropdown-item {
  display: flex !important;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  transition: all 0.2s ease;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
}

.config-action-menu .dropdown-item:hover {
  background-color: #f8fafc;
  color: #011c61 !important;
}

.config-action-menu .dropdown-item i {
  width: 20px;
  text-align: center;
  font-size: 1.1rem;
}

.config-action-menu hr {
  margin: 0.25rem 0;
  border-top: 1px solid #f1f5f9;
}

#confirmDeleteModal .btn-danger {
  background-color: #dc3545;
  border-color: #dc3545;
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

.role-primary-btn:hover {
  background-color: #022a8a;
  border-color: #022a8a;
  transform: translateY(-1px);
  color: #fff;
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

tbody tr:hover {
  background-color: #f8f9ff;
}
</style>
