<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
          Congés et absences
        </h3>
        <div class="card">
          <div class="card-body">
            <div class="input-group input-group-sm mb-3 w-100">
              <router-link to="/grh/vacations/create">
                <button
                  class="btn btn-primary mr-2"
                  style="background-color: #011c61 !important; border-color: #011c61 !important; color: white !important;"
                  type="button"
                >
                  Nouvelle demande
                </button>
              </router-link>
              &nbsp;&nbsp;
              <input
                @input="load()"
                type="text"
                v-model="q"
                class="form-control rounded-pill py-3"
                placeholder="Rechercher une demande (employé, type) ..."
                aria-label=""
              />
            </div>

            <div class="table-responsive" style="min-height: 200px">
              <div v-if="loading" class="skeleton-loader">
                <div class="skeleton-row" v-for="i in 5" :key="i"></div>
              </div>
              <table
                v-else
                id="order-listing"
                ref="myTable"
                class="table table-bordered table-hover"
              >
                <thead>
                  <tr style="background-color: #011c61; color: white">
                    <th>#</th>
                    <th>Utilisateur</th>
                    <th>Type</th>
                    <th>Période</th>
                    <th>Statut</th>
                    <th>Motif rejet</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(v, i) in vacations" :key="v.uuid">
                    <td>{{ i + 1 }}</td>
                    <td style="font-weight: bold">
                      <span v-if="v.user">
                        {{
                          v.user.name ||
                          (v.user.prenom && v.user.nom_utilisateur
                            ? `${v.user.prenom} ${v.user.nom_utilisateur}`
                            : v.user.email)
                        }}
                      </span>
                      <span v-else class="text-muted">{{
                        v.users_id || "-"
                      }}</span>
                    </td>
                    <td>
                      <span v-if="v.type_vacation">{{
                        v.type_vacation.name
                      }}</span>
                      <span v-else class="text-muted">{{
                        v.type_vacations_id || "-"
                      }}</span>
                    </td>
                    <td>
                      {{ formatDate(v.start_date) }} -
                      {{ formatDate(v.end_date) }}
                    </td>
                    <td>
                      <span :class="statusClass(v.status)">{{
                        statusLabel(v.status)
                      }}</span>
                    </td>
                    <td>{{ v.reject_reason || "-" }}</td>
                    <td class="text-center">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          style="padding: 0px 10px"
                          class="btn btn-light dropdown-toggle"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                        >
                          &nbsp;
                          <i class="fa fa-tasks" aria-hidden="true"></i> &nbsp;
                        </button>
                        <div class="dropdown-menu action-button-div" style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%)">
                          <a
                            v-if="(v.status || '').toLowerCase() === 'pending'"
                            @click="approve(v.uuid)"
                            class="dropdown-item"
                            style="cursor: pointer;"
                            :class="{ disabled: actionLoading }"
                          >
                            <i class="mdi mdi-check menu-icon"></i>Approuver
                          </a>
                          <a
                            v-if="(v.status || '').toLowerCase() === 'pending'"
                            @click="reject(v.uuid)"
                            class="dropdown-item"
                            style="cursor: pointer;"
                            :class="{ disabled: actionLoading }"
                          >
                            <i class="mdi mdi-close menu-icon"></i>Rejeter
                          </a>
                          <template v-if="(v.status || '').toLowerCase() !== 'pending'">
                            <span class="dropdown-item text-muted small px-3">Aucune action</span>
                          </template>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-if="!loading && vacations.length === 0" class="text-center p-4">
                <p class="text-muted">Aucune demande trouvée.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import $ from "jquery";
import "datatables.net-bs4";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.js";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.min.js";
import { vacationService } from "@/_services";
import { useToast } from "vue-toastification";

export default {
  name: "VacationIndex",
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      loading: false,
      actionLoading: false,
      q: "",
      vacations: [],
      table: null,
    };
  },
  mounted() {
    this.load();
  },
  activated() {
    this.load();
  },
  watch: {
    $route(to, from) {
      const isListRoute = to.name === "grh.vacations" || to.path === "/grh/vacations";
      const cameFromOther = from && from.name && from.name !== "grh.vacations";
      if (isListRoute && cameFromOther) {
        this.load();
      }
    },
  },
  methods: {
    async load(extraParams = {}) {
      if (
        this.$refs.myTable &&
        $.fn.DataTable &&
        $.fn.DataTable.isDataTable(this.$refs.myTable)
      ) {
        $(this.$refs.myTable).DataTable().destroy();
        this.table = null;
      }
      this.loading = true;
      try {
        const params = { _: Date.now(), ...extraParams };
        if (this.q) params.q = this.q;
        const res = await vacationService.getAllVacations(params);
        this.vacations = res && res.data && res.data.data ? res.data.data : [];
        
        this.$nextTick(() => {
          if (this.$refs.myTable && $.fn.DataTable && !$.fn.DataTable.isDataTable(this.$refs.myTable)) {
            this.table = $(this.$refs.myTable).DataTable({
              pageLength: 10,
              language: {
                search: "Filtrer :",
                lengthMenu: "Afficher _MENU_ éléments",
                info: "Affichage de _START_ à _END_ sur _TOTAL_ éléments",
                paginate: {
                  first: "Premier",
                  last: "Dernier",
                  next: "Suivant",
                  previous: "Précédent"
                }
              }
            });
          }
        });
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur chargement congés");
      } finally {
        this.loading = false;
      }
    },
    async approve(uuid) {
      if (!confirm("Approuver cette demande ?")) return;
      this.actionLoading = true;
      try {
        await vacationService.approveVacation(uuid, {});
        this.toast.success("Demande approuvée");
        await this.load();
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur approbation");
      } finally {
        this.actionLoading = false;
      }
    },
    async reject(uuid) {
      const reason = prompt("Motif du rejet ?");
      if (!reason) return;
      this.actionLoading = true;
      try {
        await vacationService.rejectVacation(uuid, { reject_reason: reason });
        this.toast.success("Demande rejetée");
        await this.load();
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur rejet");
      } finally {
        this.actionLoading = false;
      }
    },
    formatDate(d) {
      if (!d) return "-";
      return new Date(d).toLocaleDateString("fr-FR");
    },
    statusClass(status) {
      const s = (status || "").toLowerCase();
      if (s === "approved") return "badge badge-success px-3";
      if (s === "rejected") return "badge badge-danger px-3";
      return "badge badge-warning px-3";
    },
    statusLabel(status) {
      const s = (status || "").toLowerCase();
      const map = {
        pending: "En attente",
        approved: "Approuvé",
        rejected: "Rejeté",
      };
      return map[s] || status || "-";
    },
  },
};
</script>

<style scoped>
/* Skeleton Loader Styles */
.skeleton-loader {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
}

.skeleton-row {
  height: 40px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.badge-success {
  background-color: #28a745;
  color: white;
}
</style>
