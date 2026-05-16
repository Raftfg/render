<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
          Évaluations de performance
        </h3>
        <div class="card">
          <div class="card-body">
            <div class="input-group input-group-sm mb-3 w-100">
              <router-link to="/grh/performance/create">
                <button
                  class="btn btn-primary mr-2"
                  style="background-color: #011c61 !important; border-color: #011c61 !important; color: white !important;"
                  type="button"
                >
                  Nouvelle évaluation
                </button>
              </router-link>
              &nbsp;&nbsp;
              <input
                @input="load()"
                type="text"
                v-model="q"
                class="form-control rounded-pill py-3"
                placeholder="Rechercher une évaluation (employé) ..."
                aria-label=""
              />
            </div>

            <div class="row mb-3">
              <div class="col-md-3">
                <div class="form-group">
                  <label>Service</label>
                  <select
                    v-model.number="filters.services_id"
                    class="form-control"
                    @change="load()"
                  >
                    <option :value="null">Tous</option>
                    <option
                      v-for="s in services"
                      :key="s.id || s.uuid"
                      :value="s.id"
                    >
                      {{ s.name }}
                    </option>
                  </select>
                </div>
              </div>
              <div class="col-md-3">
                <div class="form-group">
                  <label>Type de période</label>
                  <select
                    v-model="filters.period_type"
                    class="form-control"
                    @change="load()"
                  >
                    <option value="">Tous</option>
                    <option value="monthly">Mensuelle</option>
                    <option value="quarterly">Trimestrielle</option>
                    <option value="annual">Annuelle</option>
                    <option value="custom">Libre</option>
                  </select>
                </div>
              </div>
              <div class="col-md-3">
                <div class="form-group">
                  <label>Du</label>
                  <input
                    type="date"
                    v-model="filters.start_date"
                    class="form-control"
                    @change="load()"
                  />
                </div>
              </div>
              <div class="col-md-3">
                <div class="form-group">
                  <label>Au</label>
                  <input
                    type="date"
                    v-model="filters.end_date"
                    class="form-control"
                    @change="load()"
                  />
                </div>
              </div>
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
                    <th>Employé</th>
                    <th>Service</th>
                    <th>Période</th>
                    <th>Type</th>
                    <th>Score</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(p, i) in performances" :key="p.uuid">
                    <td>{{ i + 1 }}</td>
                    <td style="font-weight: bold">
                      <span v-if="p.employer">
                        {{ p.employer.last_name }} {{ p.employer.first_name }}
                      </span>
                      <span v-else>-</span>
                    </td>
                    <td>
                      <span v-if="p.service">{{ p.service.name }}</span>
                      <span v-else>-</span>
                    </td>
                    <td>
                      {{ formatDate(p.start_date) }} -
                      {{ formatDate(p.end_date) }}
                    </td>
                    <td>{{ labelPeriodType(p.period_type) }}</td>
                    <td class="font-weight-bold text-primary">
                      {{ p.overall_score != null ? p.overall_score : "-" }}
                    </td>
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
                           <a @click="viewDetail(p.uuid)" class="dropdown-item" style="cursor: pointer;">
                            <i class="mdi mdi-eye menu-icon"></i>Détail
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-if="!loading && performances.length === 0" class="text-center p-4">
                <p class="text-muted">Aucune évaluation trouvée.</p>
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
import { employerPerformanceService, serviceService } from "@/_services";
import { useToast } from "vue-toastification";

export default {
  name: "PerformanceIndex",
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      loading: false,
      q: "",
      performances: [],
      services: [],
      table: null,
      filters: {
        services_id: null,
        period_type: "",
        start_date: "",
        end_date: "",
      },
    };
  },
  mounted() {
    this.loadRefs();
    this.load();
  },
  activated() {
    this.load();
  },
  watch: {
    $route(to, from) {
      const isListRoute = to.name === "grh.performance" || to.path === "/grh/performance";
      const cameFromOther = from && from.name && from.name !== "grh.performance";
      if (isListRoute && cameFromOther) {
        this.load();
      }
    },
  },
  methods: {
    async loadRefs() {
      try {
        const res = await serviceService.getAllServices();
        this.services = res && res.data && res.data.data ? res.data.data : [];
      } catch (e) {
        console.error(e);
      }
    },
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
        if (this.filters.services_id)
          params.services_id = this.filters.services_id;
        if (this.filters.period_type)
          params.period_type = this.filters.period_type;
        if (this.filters.start_date)
          params.start_date = this.filters.start_date;
        if (this.filters.end_date) params.end_date = this.filters.end_date;

        const res = await employerPerformanceService.getAllEmployerPerformances(params);
        this.performances = res && res.data && res.data.data ? res.data.data : [];
        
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
        this.toast.error("Erreur chargement performances");
      } finally {
        this.loading = false;
      }
    },
    viewDetail(uuid) {
      this.$router.push("/grh/performance/" + uuid);
    },
    formatDate(d) {
      if (!d) return "-";
      return new Date(d).toLocaleDateString("fr-FR");
    },
    labelPeriodType(t) {
      if (t === "monthly") return "Mensuelle";
      if (t === "quarterly") return "Trimestrielle";
      if (t === "annual") return "Annuelle";
      return "Libre";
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
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
