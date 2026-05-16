<template>
  <section class="container-scroller user-page">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <div class="card shadow-sm border-0">
          <div class="card-body">
            <div class="user-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
              <div class="mb-2 mb-md-0">
                <h3 class="user-title mb-1">Liste des utilisateurs</h3>
                <p class="user-subtitle mb-0 text-muted">
                  Gérez les comptes, rôles et accès de votre établissement.
                </p>
              </div>
              <div class="d-flex flex-column flex-md-row align-items-md-center">
                <div class="user-search mr-md-3 mb-2 mb-md-0">
                  <div class="input-group input-group-sm">
                    <div class="input-group-prepend">
                      <span class="input-group-text"><i class="mdi mdi-magnify"></i></span>
                    </div>
                    <input
                      type="text"
                      class="form-control"
                      v-model="searchTerm"
                      placeholder="Rechercher (nom, email, rôle)..."
                    />
                  </div>
                </div>
                <div class="user-actions text-md-right">
                  <router-link to="/user/create">
                    <button
                      type="button"
                      class="btn user-primary-btn d-inline-flex align-items-center btn-sm mt-2 mt-md-0"
                    >
                      <i class="mdi mdi-account-plus-outline mr-1"></i>
                      Nouvel utilisateur
                    </button>
                  </router-link>
                </div>
              </div>
            </div>

            <div v-if="indexSpinner" class="text-center py-5">
              <div class="spinner-border text-primary" role="status">
                <span class="sr-only">Chargement...</span>
              </div>
              <p class="mt-2 text-muted">Chargement des utilisateurs...</p>
            </div>

            <div v-else class="table-responsive mt-3">
              <table
                id="order-listing"
                ref="myTable"
                class="table table-bordered"
              >
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>Nom</th>
                    <th>Prénom(s)</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(user, index) in paginatedUsers" :key="user.uuid">
                    <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                    <td style="text-transform: uppercase">{{ user.name }}</td>
                    <td style="text-transform: capitalize">
                      {{ user.prenom }}
                    </td>
                    <td>{{ user.email }}</td>
                    <td>{{ getUserRole(user) }}</td>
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
                            @click="openDetail(user)"
                            class="dropdown-item"
                            title="Détails"
                            data-toggle="modal"
                            data-target="#userDetailModal"
                          >
                            <i class="mdi mdi-eye-outline text-info"></i>
                            <span>Consulter les détails</span>
                          </a>
                          <hr class="m-1" />
                          <a
                            @click="update(user.uuid)"
                            class="dropdown-item"
                            title="Modifier"
                          >
                            <i class="mdi mdi-pencil text-primary"></i>
                            <span>Modifier l'utilisateur</span>
                          </a>
                          <hr class="m-1" />
                          <a
                            @click="supprimer(user)"
                            class="dropdown-item text-danger font-weight-bold"
                            title="Supprimer"
                            data-toggle="modal"
                            data-target="#confirmDeleteModal"
                          >
                            <i class="mdi mdi-delete"></i>
                            <span>Supprimer le compte</span>
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination & résumé -->
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mt-3 px-1">
              <div class="text-muted small mb-2 mb-md-0">
                <span v-if="filteredUsers.length > 0">
                  Affichage de {{ (currentPage - 1) * pageSize + 1 }} à {{ Math.min(currentPage * pageSize, filteredUsers.length) }}
                  sur {{ filteredUsers.length }} utilisateur{{ filteredUsers.length > 1 ? 's' : '' }}
                </span>
                <span v-else>Aucun utilisateur trouvé.</span>
              </div>
              <div class="d-flex align-items-center">
                <select class="form-control form-control-sm mr-3" style="width: auto;" v-model.number="pageSize" @change="currentPage = 1">
                  <option :value="5">5 / page</option>
                  <option :value="10">10 / page</option>
                  <option :value="25">25 / page</option>
                  <option :value="50">50 / page</option>
                </select>
                <nav aria-label="Pagination utilisateurs">
                  <ul class="pagination pagination-sm mb-0">
                    <li class="page-item" :class="{ disabled: currentPage === 1 }">
                      <a class="page-link" href="#" @click.prevent="changePage(1)" title="Première page">«</a>
                    </li>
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
                    <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                      <a class="page-link" href="#" @click.prevent="changePage(totalPages)" title="Dernière page">»</a>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>

          </div><!-- /.card-body -->
        </div><!-- /.card -->
      </div><!-- /.col -->
    </div><!-- /.row -->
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
            Vous êtes sur le point de supprimer l'utilisateur
            <strong>{{ deleteName }}</strong> . Confirmez-vous cette action ?
          </div>
          <!-- <div class="modal-footer ">
            <button type="button" class="btn btn-secondary  btn-rounded" data-dismiss="modal">
              Annuler
            </button>
            <button type="button" class="btn btn-danger btn-medpay-gray" @click="confirmDelete">
              Supprimer
            </button>
          </div> -->
          <div class="modal-footer text-center">
            <button
              type="button"
              class="btn btn-danger btn-medpay-gray mx-auto d-block"
              data-dismiss="modal"
              @click="confirmDelete"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Détail Utilisateur -->
    <div
      class="modal fade"
      id="userDetailModal"
      tabindex="-1"
      role="dialog"
      aria-labelledby="userDetailModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="userDetailModalLabel">
              Détails de l'utilisateur
            </h5>
            <button type="button" class="close" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body" v-if="selectedUser">
            <p><strong>Nom complet :</strong> {{ selectedUser.prenom }} {{ selectedUser.name }}</p>
            <p><strong>Email :</strong> {{ selectedUser.email }}</p>
            <p><strong>Téléphone :</strong> {{ selectedUser.telephone || '—' }}</p>
            <p><strong>Adresse :</strong> {{ selectedUser.adresse || '—' }}</p>
            <p><strong>Sexe :</strong> {{ selectedUser.sexe || '—' }}</p>
            <p><strong>Rôle :</strong> {{ getUserRole(selectedUser) }}</p>
          </div>
          <div class="modal-body" v-else>
            <p class="text-muted mb-0">Aucun utilisateur sélectionné.</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeDetail">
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
import { LoginService } from "@/_services";
import { roleService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";
export default {
  name: "create-actes-medicaux",
  data() {
    return {
      today: new Date().toISOString().split("T")[0],
      // userr: JSON.parse(localStorage.getItem("user")),
      // permission: JSON.parse(localStorage.getItem("permission")) || [],
      users: [],
      table: null,
      deleteUserRef: null,
      deleteName: "",
      email: "",
      name: "",
      prenom: "",
      telephone: "",
      roles: [],
      adresse: "",
      sexe: "",
      user: {},
      selectedUser: null,
      showDeleteModal: false,
      showDetailModal: false,
      searchTerm: "",
      currentPage: 1,
      pageSize: 10,
      indexSpinner: false,
    };
  },
  mounted() {
    this.fetchUsers();
    this.$root.$on("users-changed", this.handleUsersChanged);
  },
  beforeDestroy() {
    this.$root.$off("users-changed", this.handleUsersChanged);
  },
  computed: {
    sortedUsers() {
      if (!this.users) return [];
      return [...this.users].sort((a, b) => {
        const aDate = new Date(a.created_at || a.updated_at || 0).getTime();
        const bDate = new Date(b.created_at || b.updated_at || 0).getTime();
        if (aDate || bDate) return bDate - aDate;
        if (a.id && b.id) return b.id - a.id;
        return (b.name || "").localeCompare(a.name || "");
      });
    },
    filteredUsers() {
      const term = (this.searchTerm || "").toLowerCase().trim();
      if (!term) return this.sortedUsers;
      return this.sortedUsers.filter((u) => {
        const roleName = u.roles && u.roles[0] ? u.roles[0].name : "";
        return (
          (u.name || "").toLowerCase().includes(term) ||
          (u.prenom || "").toLowerCase().includes(term) ||
          (u.email || "").toLowerCase().includes(term) ||
          (roleName || "").toLowerCase().includes(term)
        );
      });
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredUsers.length / this.pageSize));
    },
    paginatedUsers() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.filteredUsers.slice(start, start + this.pageSize);
    },
  },
  watch: {
    $route(to, from) {
      // Re-charger la liste chaque fois que la route change (ex. retour depuis la page creation)
      this.fetchUsers();
    }
  },
  methods: {
    handleUsersChanged(payload) {
      // Si pas de payload spécifique, recharger complètement
      if (!payload || !payload.user || !payload.user.uuid) {
        this.fetchUsers();
        return;
      }

      const user = payload.user;
      const existingIndex = this.users.findIndex(u => u.uuid === user.uuid);

      if (payload.type === "deleted") {
        if (existingIndex !== -1) {
          this.users.splice(existingIndex, 1);
        }
      } else if (payload.type === "updated") {
        if (existingIndex !== -1) {
          this.$set(this.users, existingIndex, { ...this.users[existingIndex], ...user });
        } else {
          this.users.unshift(user);
        }
      } else if (payload.type === "created") {
        if (existingIndex === -1) {
          this.users.unshift(user);
        }
      } else {
        this.fetchUsers();
      }
    },
    fetchUsers(forceRefresh = false) {
      this.indexSpinner = true;
      const params = forceRefresh ? { refresh: true } : {};

      Promise.all([
        roleService.getAllRoles(params),
        LoginService.getAllUsers(params)
      ]).then(([rolesRes, usersRes]) => {
        this.roles = rolesRes.data.data;
        this.users = usersRes.data.data || [];
        this.indexSpinner = false;
        
        if ((this.currentPage - 1) * this.pageSize >= this.users.length) {
          this.currentPage = 1;
        }
      }).catch(err => {
        console.error("Erreur chargement utilisateurs:", err);
        this.indexSpinner = false;
      });
    },
    bsModal(id, action) {
      const el = document.getElementById(id);
      if (!el) return;
      const Modal = window.bootstrap ? window.bootstrap.Modal : null;
      if (Modal) {
        const instance = Modal.getOrCreateInstance ? Modal.getOrCreateInstance(el) : new Modal(el);
        action === 'show' ? instance.show() : instance.hide();
      } else if (window.$) {
        window.$(el).modal(action);
      }
    },
    openDetail(user) {
      this.selectedUser = user;
      this.bsModal('userDetailModal', 'show');
    },
    closeDetail() {
      this.selectedUser = null;
      this.bsModal('userDetailModal', 'hide');
    },
    update(uuid) {
      this.$router.push("/user/update/" + uuid);
    },
    supprimer(user) {
      this.deleteUserRef = user;
      this.deleteName = user.name + " " + user.prenom;
      this.bsModal('confirmDeleteModal', 'show');
    },
    getUserRole(user) {
      return user && user.roles && user.roles.length > 0
        ? user.roles[0].name
        : "Aucun rôle";
    },
    confirmDelete() {
      if (this.deleteUserRef) {
        LoginService.deleteUser(this.deleteUserRef.uuid)
          .then((res) => {
            const index = this.users.findIndex(u => u.uuid === this.deleteUserRef.uuid);
            if (index !== -1) {
              const deletedUser = this.users[index];
              this.users.splice(index, 1);
              this.$root.$emit("users-changed", { type: "deleted", user: deletedUser });
            }
            console.log(res);
            this.$toast.success("Utilisateur supprimé avec succès !", {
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
            console.log(err);
          })
          .finally(() => {
            this.deleteUserRef = null;
            this.deleteName = "";
          });
      }
    },
    changePage(page) {
      if (page < 1 || page > this.totalPages) return;
      this.currentPage = page;
    },
    exportCsv() {
      if (!this.filteredUsers.length) return;
      const headers = ["Nom", "Prénom", "Email", "Téléphone", "Adresse", "Sexe", "Rôle"];
      const rows = this.filteredUsers.map((u) => {
        const roleName = this.getUserRole(u);
        return [
          u.name || "",
          u.prenom || "",
          u.email || "",
          u.telephone || "",
          u.adresse || "",
          u.sexe || "",
          roleName || "",
        ];
      });
      const csvContent =
        [headers, ...rows]
          .map((row) =>
            row
              .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
              .join(",")
          )
          .join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "utilisateurs.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    exportJson() {
      const data = this.filteredUsers || [];
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "utilisateurs.json");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
  },
};
</script>

<style scoped>
@import "../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
/* @import '../../../node_modules/datatables.net-dt/css/jquery.dataTables.css'; */

@import "../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";
/* @import '../../../node_modules/datatables.net-buttons-bs4/css/buttons.bootstrap4.css'; */

/* 
@import '../../assets/datatable/dataTables.bootstrap4.css';
@import '../../assets/datatable/vendor.bundle.base.css'; */
/* @import '../../assets/datatable/dataTables.bootstrap4.css'; */

table {
  /* border-collapse: collapse; */
  width: 100%;
  min-width: 900px;
}

th {
  background-color: #f1f3f8;
  font-weight: 600;
}

th,
td {
  /* border: 1px solid rgb(139, 139, 139); */
  padding: 8px;
  text-align: left;
}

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

/* S’assurer que le défilement se passe dans le corps du modal si besoin */
.modal-body {
  padding-bottom: 1rem;
}

.modal-content {
  background-color: #fff;
  border-radius: 12px;
  padding: 1.5rem 1.75rem;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
  border: none;
}

.modal-header {
  border-bottom: none;
  padding-bottom: 0;
}

.modal-title {
  margin-bottom: 0.75rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: #011c61;
}

.close {
  font-size: 24px;
  font-weight: bold;
  color: #000;
}

.alert {
  margin-bottom: 20px;
  background-color: #d4edda;
  color: #155724;
  border-color: #c3e6cb;
  border-radius: 0.25rem;
  padding: 0.75rem 1.25rem;
}

.alert p {
  margin: 0;
}

.row {
  margin-bottom: 10px;
}

.text-right {
  text-align: right;
}

.text-left {
  text-align: left;
}

/* .text-bold {
  font-weight: bold;
} */

.modal-footer {
  border-top: none;
  text-align: center;
}

.btn-secondary {
  background-color: #6c757d;
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.card .card-title {
  text-transform: none;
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

/* Layout & header design */
.user-page {
  background-color: #f4f7fb;
  padding-top: 1rem;
}

.user-header .user-title {
  font-weight: 700;
  color: #011c61;
}

.user-header .user-subtitle {
  font-size: 0.9rem;
}

.user-primary-btn {
  background-color: #011c61;
  border-color: #011c61;
  border-radius: 999px;
  font-weight: 600;
  padding: 0.5rem 1.5rem;
  color: #fff;
  box-shadow: 0 4px 10px rgba(1, 28, 97, 0.25);
  transition: all 0.2s ease;
}

.user-primary-btn:hover {
  background-color: #022a8a;
  border-color: #022a8a;
  transform: translateY(-1px);
  color: #fff;
}

tbody tr:hover {
  background-color: #f8f9ff;
}
</style>
