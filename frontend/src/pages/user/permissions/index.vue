<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <div class="card">
          <div class="card-body p-4">
            <div class="permission-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
              <div class="mb-3 mb-md-0">
                <h3 class="permission-title mb-1" style="color: #011c61; font-weight: 700;">Assignation des permissions</h3>
                <p class="permission-subtitle mb-0 text-muted">
                  Gérez les accès et les habilitations pour chaque rôle utilisateur.
                </p>
              </div>
            </div>
            
            <form class="forms-sample" @submit.prevent="addDroitUser">
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
                <div class="form-group mb-3 mb-md-0" style="min-width: 300px;">
                  <label for="role_id" class="font-weight-bold text-muted small text-uppercase mb-2 d-block">Sélectionnez le rôle à paramétrer</label>
                  <select id="role_id" v-model="uuid" class="form-control form-control-lg custom-select shadow-sm" @change="roleSelected" style="border-radius: 8px; border: 1px solid #e0e0e0; cursor: pointer; height: 48px;">
                    <option value="" disabled>Choisir un rôle...</option>
                    <option v-for="role in roles" :value="role.uuid" :key="role.uuid">
                      {{ role.name }}
                    </option>
                  </select>
                </div>
                
                <div class="input-group shadow-sm" style="max-width: 350px;">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0" style="border-radius: 8px 0 0 8px; border-color: #e0e0e0;">
                      <i class="mdi mdi-magnify text-muted" style="font-size: 1.2rem;"></i>
                    </span>
                  </div>
                  <input
                    type="text"
                    class="form-control border-left-0 pl-1"
                    v-model="searchTerm"
                    placeholder="Filtrer les permissions..."
                    style="border-radius: 0 8px 8px 0; border-color: #e0e0e0; height: 48px; box-shadow: none; font-size: 1rem;"
                  />
                </div>
              </div>

              <div class="table-responsive mt-2">
                <table id="order-listing" ref="myTable" class="table table-bordered">
                  <thead>
                    <tr style="background-color: rgb(216, 218, 216)">
                      <th>#</th>
                      <th>Permissions</th>
                      <th class="text-center mx-auto pb-4 pl-4 pr-0">
                        <input type="checkbox" class="form-check-input checkbox" id="checkAll" v-model="allChecked"
                          @change="checkAllPermissions" />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(perm, index) in paginatedPermissions" :value="perm.uuid" :key="perm.uuid">
                      <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                      <td>{{ perm.name }}</td>
                      <td class="text-center mx-auto pb-4 pl-4 pr-0">
                        <input :id="'perm' + index" type="checkbox" class="form-check-input checkbox"
                          v-model="perm.checked" :checked="perm.checked" @change="canSubmitForm" />
                      </td>
                    </tr>
                    <tr v-if="paginatedPermissions.length === 0">
                      <td colspan="3" class="text-center py-4 text-muted">Aucune permission trouvée.</td>
                    </tr>
                  </tbody>
                </table>
                
                <!-- Pagination -->
                <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mt-3 px-1">
                  <div class="text-muted small mb-2 mb-md-0">
                    <span v-if="filteredPermissions.length > 0">
                      Affichage de {{ (currentPage - 1) * pageSize + 1 }} à {{ Math.min(currentPage * pageSize, filteredPermissions.length) }}
                      sur {{ filteredPermissions.length }} permission{{ filteredPermissions.length > 1 ? 's' : '' }}
                    </span>
                  </div>
                  <div class="d-flex align-items-center">
                    <select class="form-control form-control-sm mr-3" style="width: auto;" v-model.number="pageSize" @change="currentPage = 1">
                      <option :value="10">10 / page</option>
                      <option :value="25">25 / page</option>
                      <option :value="50">50 / page</option>
                      <option :value="100">100 / page</option>
                    </select>
                    <nav aria-label="Pagination">
                      <ul class="pagination pagination-sm mb-0">
                        <li class="page-item" :class="{ disabled: currentPage === 1 }">
                          <a class="page-link" href="#" @click.prevent="changePage(currentPage - 1)">‹</a>
                        </li>
                        <li
                          v-for="page in totalPages"
                          :key="page"
                          class="page-item"
                          :class="{ active: page === currentPage }"
                        >
                          <a class="page-link" href="#" @click.prevent="changePage(page)">{{ page }}</a>
                        </li>
                        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                          <a class="page-link" href="#" @click.prevent="changePage(currentPage + 1)">›</a>
                        </li>
                      </ul>
                    </nav>
                  </div>
                </div>
                <div class="text-right mt-4 mb-2">
                  <b-button type="submit" class="role-primary-btn rounded-pill px-5 font-weight-bold shadow-sm" variant="primary"
                    :disabled="!canSubmit" style="background-color: #011c61; border-color: #011c61; color: white;">
                    <i class="mdi mdi-check-circle-outline mr-2" v-if="canSubmit"></i> Enregistrer les modifications
                  </b-button>
                </div>
            </div>
            </form>
          </div>
        </div>
      </div>
    </div>
    <div class="modal fade" id="successModal" tabindex="-1" role="dialog" aria-labelledby="successModalLabel"
      aria-hidden="true" style="z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content custom-modal">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold" id="successModalLabel">Information</h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4 text-center">
            <i v-if="successMessage" class="mdi mdi-check-circle-outline text-success" style="font-size: 3rem;"></i>
            <i v-if="errorMessage" class="mdi mdi-alert-circle-outline text-danger" style="font-size: 3rem;"></i>
            <p v-if="successMessage" class="mt-3 font-weight-bold" style="font-size: 1.1rem; color: #333;">{{ successMessage }}</p>
            <p v-if="errorMessage" class="mt-3 font-weight-bold" style="font-size: 1.1rem; color: #dc3545;">{{ errorMessage }}</p>
          </div>
          <div class="modal-footer border-0 justify-content-center pb-4">
            <button type="button" class="btn btn-light btn-lg rounded-pill px-5 font-weight-bold shadow-sm" data-dismiss="modal">
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="modal fade" id="resultModal" tabindex="-1" role="dialog" aria-labelledby="resultModalLabel"
      aria-hidden="true" style="z-index: 1050;">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content custom-modal">
          <div class="modal-header custom-modal-header">
            <h5 class="modal-title text-white mx-auto font-weight-bold" id="resultModalLabel">Résultat</h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4 text-center">
            <i v-if="detachSuccessMessage" class="mdi mdi-check-circle-outline text-success" style="font-size: 3rem;"></i>
            <i v-if="errorMessage" class="mdi mdi-alert-circle-outline text-danger" style="font-size: 3rem;"></i>
            <p v-if="detachSuccessMessage" class="mt-3 font-weight-bold" style="font-size: 1.1rem; color: #333;">{{ detachSuccessMessage }}</p>
            <p v-if="errorMessage" class="mt-3 font-weight-bold" style="font-size: 1.1rem; color: #dc3545;">{{ errorMessage }}</p>
          </div>
          <div class="modal-footer border-0 justify-content-center pb-4">
            <button type="button" class="btn btn-light btn-lg rounded-pill px-5 font-weight-bold shadow-sm" data-dismiss="modal">
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<script>
import "bootstrap/dist/js/bootstrap.bundle.js";

import { roleService } from "@/_services";
import { permissionService } from "@/_services";
export default {
  name: "permissions-role",
  data() {
    return {
      today: new Date().toISOString().split("T")[0],
      uuid: "",
      detachSuccessMessage: "",
      roles: [],
      permissions: [],
      permission: "",
      role: "",
      allChecked: false,
      checkedKeys: [],
      successMessage: "",
      errorMessage: "",
      canSubmit: false,
      searchTerm: "",
      currentPage: 1,
      pageSize: 10,
    };
  },
  computed: {
    filteredPermissions() {
      const term = (this.searchTerm || "").toLowerCase().trim();
      if (!term) return this.permissions;
      return this.permissions.filter((p) =>
        (p.name || "").toLowerCase().includes(term)
      );
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredPermissions.length / this.pageSize));
    },
    paginatedPermissions() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredPermissions.slice(start, start + this.pageSize);
    },
  },
  watch: {
    searchTerm() {
      this.currentPage = 1;
    }
  },
  mounted() {
    this.loadRoles();
    this.loadPermissions();
  },
  methods: {
    checkAllPermissions: function () {
      let localPermissions = this.permissions;
      this.permissions = [];
      localPermissions.forEach((perm) => {
        perm.checked = this.allChecked;
      });
      this.permissions = localPermissions;
    },
    canSubmitForm() {
      // Vérifier si un rôle est sélectionné et au moins une permission est cochée
      this.canSubmit =
        this.uuid !== "" && this.permissions.some((p) => p.checked);
    },
    loadRoles() {
      roleService
        .getAllRoles()
        .then((response) => {
          this.roles = response.data.data;

        })
        .catch((error) => {
          console.log(error);
        });
    },
    loadPermissions() {
      permissionService
        .getAllPermissions()
        .then((response) => {
          this.permissions = response.data.data;

          this.permissions.forEach(
            (permission) => (permission.checked = false)
          );
        })
        .catch((error) => {
          console.log(error);
        });
    },

    roleSelected() {
      if (this.uuid != "") {
        console.log("Role selected:", this.uuid); // Afficher le rôle sélectionné
        this.getPermissionsForRole(this.uuid);
      }
    },

    getPermissionsForRole(roleUuid) {
      roleService
        .getPermissionsForRole(roleUuid)
        .then((response) => {
          const permissionsForRole = response.data;
          console.log("Permissions for role:", permissionsForRole); // Afficher les permissions associées au rôle
          let localPermissions = this.permissions;
          this.permissions = [];

          localPermissions.forEach((perm) => {
            perm.checked = permissionsForRole.some((p) => p.uuid === perm.uuid);
          });
          this.permissions = localPermissions;
          this.canSubmitForm();
        })
        .catch((error) => {
          console.error(
            "Erreur lors de la récupération des permissions:",
            error
          );
        });
    },
    addDroitUser() {
      if (!this.uuid) {
        this.successMessage = "";
        this.errorMessage = "Veuillez sélectionner un rôle.";
        $("#resultModal").modal("show");
        return;
      }
      const selectedPermissions = this.permissions
        .filter((permission) => permission.checked)
        .map((permission) => permission.uuid);

      if (selectedPermissions.length === 0) {
        this.successMessage = "";
        this.errorMessage = "Veuillez cocher au moins une permission.";
        $("#resultModal").modal("show");
        return;
      }
      const uncheckedPermissions = this.permissions
        .filter((permission) => !permission.checked)
        .map((permission) => permission.uuid);

      let updateMessage = "Modifications ont été enregistrées au rôle.";

      if (uncheckedPermissions.length > 0) {
        // Détacher les permissions seulement si des permissions sont décochées
        roleService
          .detachPermissionsFromRole(this.uuid, uncheckedPermissions)
          .then((response) => {
            console.log(response);
            // this.detachSuccessMessage = "Les permissions ont été détachées avec succès.";
            this.detachSuccessMessage = "Les modifications ont été enregistrées au rôle avec succès.";
            this.permissions.forEach((permission) => {
              permission.checked = false;
            });
            this.getPermissionsForRole(this.uuid);
          })
          .catch((error) => {
            console.log(error);
            this.detachSuccessMessage = "";
            this.errorMessage = "Une erreur s'est produite lors du détachement des permissions.";
            updateMessage = "Une erreur s'est produite lors du détachement des permissions.";
          });
      }

      // Assigner les permissions seulement si des permissions sont cochées
      if (
        this.roles &&
        this.permissions &&
        this.roles.length > 0 &&
        this.permissions.length > 0
      ) {
        const alreadyAssigned = this.roles.some((role) => {
          if (role.permissions && role.permissions.length > 0) {
            return role.permissions.every((assignedPermission) =>
              selectedPermissions.includes(assignedPermission)
            );
          }
          return false;
        });

        if (alreadyAssigned) {
          this.successMessage = "";
          this.errorMessage = "Les permission(s) sont/est déjà assignée(s) au rôle.";
          $("#resultModal").modal("show");
          return;
        }
      }

      roleService
        .droitUsers({
          uuid: this.uuid,
          permissions: selectedPermissions,
        })
        .then((response) => {
          console.log(response);
          this.successMessage = updateMessage;
          this.permissions.forEach((permission) => {
            permission.checked = false;
          });
          this.getPermissionsForRole(this.uuid);
        })
        .catch((error) => {
          console.log(error);
          this.successMessage = "";
          this.errorMessage = "Une erreur s'est produite lors de l'assignation de la permission au rôle.";
          updateMessage = "Une erreur s'est produite lors de l'assignation de la permission au rôle.";
        })
        .finally(() => {
          // Afficher le message, que ce soit une réussite ou une erreur
          $("#resultModal").modal("show");
        });
    },
    showDetail() {
      $("#showDetail").modal("show");
    },
    changePage(page) {
      if (page < 1 || page > this.totalPages) return;
      this.currentPage = page;
    },
  },
};
</script>
<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
/* @import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css"; */
/* @import '../../../node_modules/datatables.net-dt/css/jquery.dataTables.css'; */

@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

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
  background-color: #011c61;
}

input[type="checkbox"].demo2 {
  display: none;
}

input[type="checkbox"].demo2+label::before {
  content: "";
  border: 1px solid #011c61;
  padding: 0 0.6rem;
  margin-right: 0.3rem;
}

input[type="checkbox"].demo2:checked+label::before {
  background-color: #011c61;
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

.card .card-title {
  text-transform: none;
}

tbody tr:hover {
  background-color: #f8f9ff;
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
</style>
