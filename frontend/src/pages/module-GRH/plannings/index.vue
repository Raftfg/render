<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
          Plannings de travail
        </h3>
        <div class="card">
          <div class="card-body">
            <div class="input-group input-group-sm mb-3 w-100">
              <router-link to="/grh/plannings/create">
                <button 
                  class="btn btn-primary mr-2" 
                  style="background-color: #011c61 !important; border-color: #011c61 !important; color: white !important;"
                  type="button"
                >
                  Nouveau planning
                </button>
              </router-link>
              &nbsp;&nbsp;
              <input 
                @input="fetchPlannings(q)" 
                type="text" 
                v-model="q" 
                class="form-control rounded-pill py-3" 
                placeholder="Rechercher un planning ..."
                aria-label="">
            </div>

            <div class="table-responsive" style="min-height:200px">
              <table id="plannings-table" ref="myTable" class="table table-bordered table-hover">
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>Employé</th>
                    <th>Service</th>
                    <th>Période</th>
                    <th>Type</th>
                    <th>Statut</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(planning, index) in plannings" :key="planning.uuid">
                    <td>{{ index + 1 }}</td>
                    <td>
                      <span v-if="planning.employer">
                        {{ planning.employer.last_name }} {{ planning.employer.first_name }}
                      </span>
                      <span v-else>-</span>
                    </td>
                    <td>
                      <span v-if="planning.service">
                        {{ planning.service.name }}
                      </span>
                      <span v-else>-</span>
                    </td>
                    <td>
                      {{ formatDate(planning.start_date) }} - {{ formatDate(planning.end_date) }}
                    </td>
                    <td>{{ planning.period_type }}</td>
                    <td>
                      <span :class="getStatusClass(planning.status)">
                        {{ planning.status }}
                      </span>
                    </td>
                    <td class="text-center">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          id="btnGroupDrop1"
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
                        <div class="dropdown-menu action-button-div" aria-labelledby="btnGroupDrop1" style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%)">
                          <a @click="viewDetail(planning.uuid)" class="dropdown-item" style="cursor: pointer;">
                            <i class="mdi mdi-eye menu-icon"></i>Détail
                          </a>
                          <hr class="m-1" />
                          <a @click="editPlanning(planning.uuid)" class="dropdown-item" style="cursor: pointer;">
                            <i class="fa fa-pencil-square-o" aria-hidden="true"></i>Modifier
                          </a>
                          <a v-if="planning.status === 'draft'" @click="publishPlanning(planning.uuid)" class="dropdown-item" style="cursor: pointer;">
                            <i class="mdi mdi-check menu-icon"></i>Publier
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="plannings.length === 0">
                    <td colspan="7" class="text-center">Aucun planning trouvé</td>
                  </tr>
                </tbody>
              </table>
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

import { planningService, employerService } from "@/_services";

export default {
  name: "Plannings",
  data() {
    return {
      plannings: [],
      q: "",
      table: null,
      employers: [],
    };
  },
  mounted() {
    this.loadEmployersAndPlannings();
  },
  activated() {
    this.loadEmployersAndPlannings();
  },
  watch: {
    $route(to, from) {
      const isListRoute = to.name === "grh.plannings" || to.path === "/grh/plannings";
      const cameFromOther = from && from.name && from.name !== "grh.plannings";
      if (isListRoute && cameFromOther) {
        this.loadEmployersAndPlannings();
      }
    },
  },
  methods: {
    async loadEmployersAndPlannings() {
      try {
        const res = await employerService.getAllEmployers({ _: Date.now() });
        this.employers = res && res.data && res.data.data ? res.data.data : [];
      } catch (e) {
        console.error("Erreur chargement employés pour plannings:", e);
      } finally {
        this.loadPlannings();
      }
    },
    loadPlannings() {
      if (this.$refs.myTable && $.fn.DataTable && $.fn.DataTable.isDataTable(this.$refs.myTable)) {
        $(this.$refs.myTable).DataTable().destroy();
        this.table = null;
      }
      planningService.getAllWorkSchedules({ _: Date.now() }).then((res) => {
        const rawPlannings = res.data.data || [];
        this.plannings = rawPlannings.map((p) => {
          const employer = this.getPlanningEmployer(p);
          return {
            ...p,
            employer,
          };
        });
        this.$nextTick(() => {
          if (!this.$refs.myTable) return;

          if ($.fn.DataTable && $.fn.DataTable.isDataTable(this.$refs.myTable)) {
            $(this.$refs.myTable).DataTable().destroy();
          }

          if ($.fn.DataTable) {
            this.table = $(this.$refs.myTable).DataTable({
              pageLength: 10,
              language: {
                url: "//cdn.datatables.net/plug-ins/1.10.24/i18n/French.json",
              },
            });
          }
        });
      }).catch((err) => {
        console.error("Erreur lors du chargement des plannings:", err);
        this.$toast.error("Erreur lors du chargement des plannings");
      });
    },
    fetchPlannings(query) {
      if (query && query.length > 2) {
        planningService.getAllWorkSchedules({ q: query }).then((res) => {
          const rawPlannings = res.data.data || [];
          this.plannings = rawPlannings.map((p) => ({
            ...p,
            employer: this.getPlanningEmployer(p),
          }));
        });
      } else if (!query) {
        this.loadPlannings();
      }
    },
    viewDetail(uuid) {
      this.$router.push("/grh/plannings/" + uuid);
    },
    editPlanning(uuid) {
      this.$router.push("/grh/plannings/" + uuid);
    },
    publishPlanning(uuid) {
      if (confirm("Voulez-vous publier ce planning ?")) {
        planningService.publishWorkSchedule(uuid).then(() => {
          this.$toast.success("Planning publié avec succès");
          this.loadPlannings();
        }).catch((err) => {
          console.error("Erreur lors de la publication:", err);
          this.$toast.error("Erreur lors de la publication");
        });
      }
    },
    formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleDateString('fr-FR');
    },
    getStatusClass(status) {
      const classes = {
        'draft': 'badge badge-warning',
        published: "badge badge-primary",
        'archived': 'badge badge-secondary',
      };
      return classes[status] || 'badge badge-info';
    },
    getPlanningEmployer(planning) {
      if (planning && planning.employer) {
        return planning.employer;
      }

      if (!this.employers || !this.employers.length || !planning) {
        return null;
      }

      // Essayer d'abord les champs d'ID directs
      const possibleKeys = ["employer_id", "employer_uuid", "employers_id"];
      for (const key of possibleKeys) {
        if (planning[key]) {
          const found = this.employers.find(
            (e) =>
              String(e.id) === String(planning[key]) ||
              String(e.uuid) === String(planning[key]),
          );
          if (found) return found;
        }
      }

      // Si aucun employé direct, essayer de déduire à partir du premier shift
      if (Array.isArray(planning.shifts) && planning.shifts.length > 0) {
        const firstShift = planning.shifts[0];
        if (firstShift && firstShift.employer_id) {
          const fromShift = this.employers.find(
            (e) => String(e.id) === String(firstShift.employer_id),
          );
          if (fromShift) return fromShift;
        }
      }

      return null;
    },
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";
</style>
